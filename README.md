# PrairieLearn Due Dates Extension

A Firefox extension that shows your upcoming PrairieLearn assignments due within the next 5 days.

## Features

- 📅 Shows assignments due within the next 5 days
- 🎯 Filters out completed assignments (100%)
- ⏰ Sorts by due date (soonest first)
- 📚 Monitors multiple courses simultaneously
- 🔄 Automatically checks all configured courses
- ⚙️ Easy configuration through settings page

## Installation

### Method 1: Temporary Installation (for testing)

1. Open Firefox
2. Type `about:debugging` in the address bar
3. Click "This Firefox" in the left sidebar
4. Click "Load Temporary Add-on"
5. Navigate to the extension folder and select the `manifest.json` file
6. The extension will now appear in your toolbar!

**Note:** Temporary extensions are removed when you close Firefox.

### Method 2: Permanent Installation (Developer Mode)

1. Open Firefox
2. Type `about:config` in the address bar and accept the warning
3. Search for `xpinstall.signatures.required` and set it to `false`
4. Type `about:addons` in the address bar
5. Click the gear icon and select "Install Add-on From File"
6. Select the entire extension folder (zipped) or the manifest.json file

## Usage

1. **First Time Setup:**
   - Click the extension icon (blue "PL" badge)
   - Click "⚙️ Configure Courses" at the bottom
   - Add your PrairieLearn course URLs (one per line)
   - Click "Save Settings"

2. **Finding Your Course URLs:**
   - Go to PrairieLearn
   - Navigate to a course
   - Click on "Assessments" tab
   - Copy the URL from your browser (should look like: `https://us.prairielearn.com/pl/course_instance/193993/assessments`)
   - Paste into settings

3. **Viewing Assignments:**
   - Click the extension icon anytime
   - See all assignments due within 5 days
   - Assignments are sorted by due date (soonest first)
   - Click any assignment to open it in PrairieLearn

## Default Courses

The extension comes pre-configured with these courses:
- https://us.prairielearn.com/pl/course_instance/193993/assessments
- https://us.prairielearn.com/pl/course_instance/187789/assessments
- https://us.prairielearn.com/pl/course_instance/187129/assessments

You can change these in the settings.

## How It Works

The extension:
1. Fetches the assessments page for each configured course
2. Parses the HTML to extract assignment information
3. Filters for assignments due within 5 days
4. Excludes completed assignments (100%)
5. Sorts by due date and displays in a popup

## Troubleshooting

**No assignments showing:**
- Make sure you're logged into PrairieLearn in Firefox
- Check that your course URLs are correct
- Verify assignments exist that are due within the next 5 days

**Extension not loading:**
- Make sure you selected the `manifest.json` file
- Check the Browser Console (Ctrl+Shift+J) for errors
- Verify you have the necessary permissions

**Assignments not parsing correctly:**
- The extension relies on PrairieLearn's HTML structure
- If PrairieLearn updates their layout, the extension may need updates
- Open an issue or modify the parsing logic in `popup.js`

## Permissions

The extension requires:
- `storage`: To save your course URLs
- `https://us.prairielearn.com/*`: To fetch and parse assignment data

## Customization

You can modify:
- **5-day window**: Edit `isDueWithinFiveDays()` function in `popup.js`
- **Styling**: Edit `popup.html` CSS section
- **Parsing logic**: Edit the parsing section in `popup.js` if PrairieLearn changes their HTML structure

## Privacy

- All data stays local in your browser
- No data is sent to any external servers
- The extension only accesses PrairieLearn pages you've configured

## License

Free to use and modify!

## Support

If you run into issues:
1. Check the Browser Console for errors
2. Verify your course URLs are correct
3. Make sure you're logged into PrairieLearn
4. Try reloading the extension

Enjoy tracking your assignments! 📚
