// Parse due date from PrairieLearn format
function parseDueDate(dateString) {
  if (!dateString || dateString === 'None') return null;
  
  // Format: "100% until 23:59, Wed, Nov 12" or "90% until 23:59, Mon, Nov 10"
  const match = dateString.match(/until (\d{2}):(\d{2}), \w+, (\w+) (\d+)/);
  if (!match) return null;
  
  const [_, hours, minutes, month, day] = match;
  
  // Month mapping
  const months = {
    'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
    'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
  };
  
  const currentYear = new Date().getFullYear();
  const dueDate = new Date(currentYear, months[month], parseInt(day), parseInt(hours), parseInt(minutes));
  
  // If the date is in the past, assume it's next year
  if (dueDate < new Date()) {
    dueDate.setFullYear(currentYear + 1);
  }
  
  return dueDate;
}

// Check if assignment is due within the next 5 days
function isDueWithinFiveDays(dueDate) {
  if (!dueDate) return false;
  
  const now = new Date();
  const fiveDaysFromNow = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
  
  return dueDate >= now && dueDate <= fiveDaysFromNow;
}

// Format date for display
function formatDueDate(dueDate) {
  const now = new Date();
  const diffMs = dueDate - now;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  
  const options = { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };
  const formatted = dueDate.toLocaleString('en-US', options);
  
  if (diffHours < 24) {
    return `${formatted} (in ${diffHours}h)`;
  } else if (diffDays === 1) {
    return `${formatted} (tomorrow)`;
  } else {
    return `${formatted} (in ${diffDays} days)`;
  }
}

// Fetch assignments from a single course
async function fetchCourseAssignments(courseUrl) {
  try {
    const response = await fetch(courseUrl);
    const html = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    // Extract course name from page title or heading
    const courseTitle = doc.querySelector('title')?.textContent || 'Unknown Course';
    console.log(`Processing course: ${courseTitle} (${courseUrl})`);
    
    const assignments = [];
    
    // Find all table rows that contain assignments
    const rows = doc.querySelectorAll('tr');
    console.log(`Found ${rows.length} table rows`);
    
    rows.forEach((row, index) => {
      // Look for a link containing "/assessment" or "/assessment_instance"
      const link = row.querySelector('a[href*="/assessment"]');
      if (!link) return;
      
      const name = link.textContent.trim();
      if (!name) return;
      
      // Get all table cells in this row
      const cells = Array.from(row.querySelectorAll('td'));
      if (cells.length < 3) {
        console.log(`⚠️ ${name}: Only ${cells.length} cells (need at least 3) - SKIPPING`);
        return;
      }
      
      // First cell: Get the badge/label (Lab7, HW5, Quiz6, etc.)
      let label = '';
      const labelElement = cells[0].querySelector('.badge');
      if (labelElement) {
        label = labelElement.textContent.trim();
      }
      
      // Second cell should contain the assignment link (already found above)
      
      // Third cell: Get the due date
      let dueDateString = null;
      if (cells[2]) {
        const cellText = cells[2].textContent.trim();
        // Look for pattern like "100% until 23:59, Wed, Nov 12"
        const dueDateMatch = cellText.match(/(\d+)% until (\d{2}:\d{2}, \w+, \w+ \d+)/);
        if (dueDateMatch) {
          dueDateString = `${dueDateMatch[1]}% until ${dueDateMatch[2]}`;
        } else if (cellText.toLowerCase().includes('none')) {
          dueDateString = 'None';
        }
      }
      
      // Fourth cell: Get the score/status
      let status = 'Not started';
      if (cells.length >= 4 && cells[3]) {
        const cellText = cells[3].textContent.trim();
        
        // Check for plain text "Not started" first
        if (cellText === 'Not started' || cellText.toLowerCase().includes('not started')) {
          status = 'Not started';
        } else {
          // Look for progress bar
          const progressBar = cells[3].querySelector('.progress-bar');
          const progressDiv = cells[3].querySelector('.progress');
          
          if (progressBar || progressDiv) {
            // Try to get percentage from style width
            if (progressBar && progressBar.style.width) {
              const widthMatch = progressBar.style.width.match(/(\d+)%/);
              if (widthMatch) {
                status = widthMatch[1] + '%';
              }
            }
            
            // If not found in style, look for text content in any div
            if (status === 'Not started') {
              const allDivs = cells[3].querySelectorAll('div');
              for (const div of allDivs) {
                const text = div.textContent.trim();
                const percentMatch = text.match(/^(\d+)%$/);
                if (percentMatch) {
                  status = percentMatch[1] + '%';
                  break;
                }
              }
            }
            
            // Last resort: check the entire cell text for a percentage
            if (status === 'Not started') {
              const percentMatch = cellText.match(/(\d+)%/);
              if (percentMatch) {
                status = percentMatch[1] + '%';
              }
            }
          } else {
            // No progress bar element, just look for percentage in text
            const percentMatch = cellText.match(/(\d+)%/);
            if (percentMatch) {
              status = percentMatch[1] + '%';
            }
          }
        }
      }
      
      // Parse the due date
      const dueDate = parseDueDate(dueDateString);
      
      console.log(`${label} ${name}: due=${dueDateString}, status=${status}, isDueWithin5Days=${isDueWithinFiveDays(dueDate)}`);
      
      // Only include if:
      // 1. Has a valid due date within 5 days
      // 2. Not 100% complete
      if (isDueWithinFiveDays(dueDate) && status !== '100%') {
        console.log(`  ✓ Adding to list`);
        assignments.push({
          name,
          label,
          dueDate,
          dueDateString: dueDateString || 'No due date',
          status,
          url: link.href,
          courseUrl,
          courseTitle
        });
      } else {
        if (!isDueWithinFiveDays(dueDate)) {
          console.log(`  ✗ Skipped (not due within 5 days)`);
        } else if (status === '100%') {
          console.log(`  ✗ Skipped (100% complete)`);
        }
      }
    });
    
    console.log(`Total assignments added for ${courseTitle}: ${assignments.length}`);
    return assignments;
  } catch (error) {
    console.error('Error fetching course:', courseUrl, error);
    return [];
  }
}

// Display assignments in the popup
function displayAssignments(assignments) {
  const content = document.getElementById('content');
  
  if (assignments.length === 0) {
    content.innerHTML = '<div class="no-assignments">🎉 No assignments due in the next 5 days!</div>';
    return;
  }
  
  // Sort by due date (soonest first)
  assignments.sort((a, b) => a.dueDate - b.dueDate);
  
  let html = '';
  assignments.forEach(assignment => {
    const isComplete = assignment.status === '100%';
    const statusClass = isComplete ? 'status-complete' : 'status-incomplete';
    
    html += `
      <div class="assignment">
        <div class="assignment-header">
          <div>
            ${assignment.label ? `<span class="assignment-label">${assignment.label}</span>` : ''}
            <a href="${assignment.url}" class="assignment-name" target="_blank">${assignment.name}</a>
          </div>
        </div>
        <div class="assignment-info">
          <div class="due-date">Due: ${formatDueDate(assignment.dueDate)}</div>
          <div>Status: <span class="${statusClass}">${assignment.status}</span></div>
          <div class="course-name">${assignment.courseTitle}</div>
        </div>
      </div>
    `;
  });
  
  content.innerHTML = html;
}

// Main function
async function loadAssignments() {
  const content = document.getElementById('content');
  
  try {
    // Get configured courses from storage
    const result = await browser.storage.sync.get('courses');
    const courses = result.courses || [
      'https://us.prairielearn.com/pl/course_instance/193993/assessments',
      'https://us.prairielearn.com/pl/course_instance/187789/assessments',
      'https://us.prairielearn.com/pl/course_instance/187129/assessments'
    ];
    
    console.log('Configured courses:', courses);
    console.log('Total courses to check:', courses.length);
    
    if (courses.length === 0) {
      content.innerHTML = '<div class="error">No courses configured. Click settings below to add courses.</div>';
      return;
    }
    
    // Fetch assignments from all courses
    const allAssignments = [];
    for (const courseUrl of courses) {
      console.log(`\n===== Starting fetch for: ${courseUrl} =====`);
      const assignments = await fetchCourseAssignments(courseUrl);
      allAssignments.push(...assignments);
    }
    
    console.log('\n===== ALL COURSES PROCESSED =====');
    console.log('Total assignments found:', allAssignments.length);
    
    displayAssignments(allAssignments);
    
  } catch (error) {
    content.innerHTML = `<div class="error">Error loading assignments: ${error.message}</div>`;
    console.error(error);
  }
}

// Settings link handler
document.getElementById('settings').addEventListener('click', (e) => {
  e.preventDefault();
  browser.runtime.openOptionsPage();
});

// Load assignments when popup opens
loadAssignments();
