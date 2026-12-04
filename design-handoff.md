# Lost & Found: UI/UX Handoff

Reference mockup: `lost-found-mockup.html` (single file, open in any browser).

## Colours (use as CSS variables)

```css
:root {
  --primary: #6B4423;      /* brown: Search button, active nav, main actions */
  --primary-dark: #4E2F17; /* hover states */
  --lost: #C2410C;         /* burnt orange: Lost items */
  --found: #4D7C4F;        /* olive green: Found items */
  --bg: #FFFFFF;
  --card: #FBF8F4;         /* cream cards */
  --text: #2B1D14;
  --muted: #8A7968;
  --border: #E7DED4;
  --radius: 8px;
}
```

## Fonts
- Headings: Georgia, serif (weight 400)
- Body and buttons: Inter, system-ui, sans-serif
- Body text minimum 16px; tap targets minimum 44px high

## Screens
1. **Home:** big serif title, three buttons (Search, Lost, Found), a revolving orbit of item cards, and an info panel that shows the clicked item.
2. **Browse:** search box, filters on the left (type, category, location), grid of item cards, empty state with a reset button.
3. **Report Lost / Report Found:** one shared form layout with the accent colour on the submit button. Name is required and shows an inline error.
4. **Item Details:** badge, name, category, description, location, date, contact, and a back link.

## Item data format (LocalStorage)

Every saved item must use these fields exactly:

```js
{
  id: 1,                      // unique number
  type: 'lost',               // 'lost' or 'found' only
  name: 'Blue Nike backpack',
  category: 'Clothing',       // Electronics | Books | ID/Cards | Clothing | Keys | Other
  description: '...',
  location: 'Library',        // Library | Canteen | Main Block | Sports Ground | Other
  date: '2026-12-01',         // YYYY-MM-DD
  contact: 'riya@college.edu'
}
```

## Motion
- Home orbit: items revolve continuously; front items are larger and brighter. Clicking an item shows its info.
- Screens rise in when opened; cards tilt in 3D on hover.
- All motion stops when the device has "reduce motion" turned on.

## Checklist before demo
- [ ] Colours match the variables above on every screen
- [ ] Lost and Found badges are visible on every item card
- [ ] Forms show the name error when submitted empty
- [ ] Item details page opens from Browse and from the orbit
- [ ] Works on a phone-width screen (no horizontal scrolling)
