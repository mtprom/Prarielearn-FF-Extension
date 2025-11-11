// Default courses (the ones you provided)
const DEFAULT_COURSES = [
  'https://us.prairielearn.com/pl/course_instance/193993/assessments',
  'https://us.prairielearn.com/pl/course_instance/187789/assessments',
  'https://us.prairielearn.com/pl/course_instance/187129/assessments'
];

// Show status message
function showStatus(message, isError = false) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${isError ? 'error' : 'success'}`;
  status.style.display = 'block';
  
  setTimeout(() => {
    status.style.display = 'none';
  }, 3000);
}

// Load saved courses
async function loadCourses() {
  try {
    const result = await browser.storage.sync.get('courses');
    const courses = result.courses || DEFAULT_COURSES;
    document.getElementById('courses').value = courses.join('\n');
  } catch (error) {
    console.error('Error loading courses:', error);
    showStatus('Error loading settings', true);
  }
}

// Save courses
async function saveCourses() {
  try {
    const textarea = document.getElementById('courses');
    const coursesText = textarea.value;
    
    // Parse URLs (one per line, ignore empty lines)
    const courses = coursesText
      .split('\n')
      .map(url => url.trim())
      .filter(url => url.length > 0);
    
    // Validate URLs
    const invalidUrls = courses.filter(url => {
      try {
        const urlObj = new URL(url);
        return !urlObj.hostname.includes('prairielearn.com');
      } catch {
        return true;
      }
    });
    
    if (invalidUrls.length > 0) {
      showStatus('Invalid URLs detected. Please check your course URLs.', true);
      return;
    }
    
    if (courses.length === 0) {
      showStatus('Please add at least one course URL', true);
      return;
    }
    
    // Save to storage
    await browser.storage.sync.set({ courses });
    showStatus('Settings saved successfully!');
    
  } catch (error) {
    console.error('Error saving courses:', error);
    showStatus('Error saving settings', true);
  }
}

// Reset to defaults
async function resetToDefaults() {
  try {
    await browser.storage.sync.set({ courses: DEFAULT_COURSES });
    document.getElementById('courses').value = DEFAULT_COURSES.join('\n');
    showStatus('Reset to default courses');
  } catch (error) {
    console.error('Error resetting:', error);
    showStatus('Error resetting settings', true);
  }
}

// Event listeners
document.getElementById('save').addEventListener('click', saveCourses);
document.getElementById('reset').addEventListener('click', resetToDefaults);

// Load courses on page load
loadCourses();
