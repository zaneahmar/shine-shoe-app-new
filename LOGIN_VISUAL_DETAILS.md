# Login Page - Visual & Technical Details

## Login Page Design

### Visual Layout
```
┌─────────────────────────────────────────┐
│                                         │
│    Shine Shoe Store                     │
│    Wholesale Management System          │
│                                         │
│  ┌─────────────────────────────────┐  │
│  │                                 │  │
│  │  Username                       │  │
│  │  [________________]             │  │
│  │                                 │  │
│  │  Password                       │  │
│  │  [________________]    👁️‍🗨️      │  │
│  │                                 │  │
│  │  [      LOGIN BUTTON     ]      │  │
│  │                                 │  │
│  │  Demo Credentials:              │  │
│  │  [ Admin ] [ Manager ] [ User ] │  │
│  │                                 │  │
│  └─────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘

Background: Purple gradient (135deg, #667eea → #764ba2)
Box: White, rounded corners, shadow effect
Animation: Slide up on load
```

## Form Validation Rules

### Username Field
- **Required**: Must not be empty
- **Type**: Text input
- **Error**: "Username is required"

### Password Field
- **Required**: Must not be empty
- **Minimum**: 3 characters
- **Error**: "Password is required" OR "Password must be at least 3 characters"
- **Masking**: Hidden by default, show/hide toggle available

### Form Submission
- Disabled during API request
- Button text changes to "Logging in..."
- Shows error message on failed authentication

## Color Scheme

```css
Primary Gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%)
Background: White (#fff)
Text: Dark gray (#333)
Labels: Dark (#333)
Helper Text: Light gray (#999)
Error: Red (#c33)
Error Background: Light red (#fee)
Focus Border: Purple (#667eea)
Focus Shadow: rgba(102, 126, 234, 0.1)
Demo Button Active: Purple (#667eea)
```

## Typography

```css
Header H1: 32px, Weight 700
Header P: 14px, Weight 400, Color #999
Labels: 14px, Weight 600
Input Text: 14px, Helvetica
Button Text: 16px, Weight 600
Demo Button Text: 12px, Weight 600
```

## Responsive Breakpoints

```css
Desktop (≥1024px):
  - Login box: Max width 500px
  - Padding: 40px
  - Full size form fields

Tablet (768px - 1023px):
  - Login box: Max width 500px
  - Padding: 30px 20px
  - Same layout

Mobile (<768px):
  - Full screen width with padding
  - Padding: 20px
  - Demo buttons wrap
  - Slightly smaller header font
```

## Animations

### Page Load
```css
Name: slideUp
Duration: 0.5s
Easing: ease-out
Effect: Slides up from 30px below with fade in
```

### Error Message
```css
Name: shake
Duration: 0.3s
Easing: ease-in-out
Effect: Horizontal shake animation
```

### Button Hover
```css
Transform: translateY(-2px)
Box Shadow: 0 10px 25px rgba(102, 126, 234, 0.3)
Duration: 0.3s
```

### Button Click
```css
Transform: translateY(0)
No shadow
Immediate response
```

## Interactive States

### Input Focus
- Border color changes to #667eea
- Box shadow adds subtle purple glow
- Smooth transition (0.3s)

### Button Hover (Enabled)
- Slight upward movement (-2px)
- Enhanced shadow
- Cursor: pointer

### Button Disabled
- Opacity: 0.7
- Cursor: not-allowed
- No hover effects

### Password Toggle Button
- Appears as emoji (👁️‍🗨️ or 👁️)
- Positioned inside password field (right side)
- Only clickable when password field is enabled
- Smooth opacity transition

### Demo Buttons
- Default: Light purple background (#f0f4ff), purple text
- Hover: Filled purple background, white text
- Disabled: Reduced opacity
- Smooth transition (0.3s)

## Session Management

### Login Flow
```
1. User submits form
2. Frontend validation
3. API call to /api/auth/login
4. Server validation
5. Token generated
6. Token stored in localStorage
7. User data stored in localStorage
8. Redux/Context state updated
9. Redirect to dashboard
```

### Logout Flow
```
1. User clicks logout button
2. API call to /api/auth/logout
3. localStorage cleared
4. Context state reset
5. Redirect to login page
```

### Persistence
```
On App Load:
1. Check localStorage for token & user
2. If exists: Restore auth state
3. If not exists: Show login page
```

## Error Handling

### Error Messages Display
```css
Background: #fee (light red)
Color: #c33 (red text)
Padding: 12px
Border-left: 4px solid #c33
Border-radius: 6px
Font-size: 14px
Animation: shake effect
```

### Error Types
1. **Validation Error**
   - Username is required
   - Password is required
   - Password minimum length

2. **Authentication Error**
   - Invalid username or password

3. **Network Error**
   - Network error. Please try again.

4. **Server Error**
   - Server error during login

## Loading States

### During Login
- Button text: "Logging in..."
- Button disabled: true
- All inputs disabled: true
- Cannot interact with form

### Demo Button Click
- All buttons disabled
- Inputs populated with demo credentials
- Shows loading state during API call

## Accessibility Features

- ✅ Proper label associations
- ✅ Input autocomplete hints (username, current-password)
- ✅ Autofocus on first input
- ✅ Button titles for password toggle
- ✅ Proper ARIA labels
- ✅ Keyboard navigation support
- ✅ Color contrast meets WCAG AA standards
- ✅ Focus indicators on inputs and buttons

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- Single CSS file with optimized styles
- No unnecessary re-renders
- Smooth animations (GPU-accelerated transforms)
- Minimal DOM manipulation
- Optimized localStorage access
- Lazy loading of protected routes

## Security Implementations

### Frontend
- Password field masked by default
- No password logged to console
- Token stored securely (localStorage)
- Clear session on logout
- CORS enabled

### Backend
- Input validation on all fields
- Error messages don't reveal user existence
- Token generation (improvement needed for production)
- Proper HTTP status codes

## Testing Checklist

- [ ] Login with valid credentials
- [ ] Login with invalid username
- [ ] Login with invalid password
- [ ] Login with empty fields
- [ ] Login with short password
- [ ] Try demo buttons
- [ ] Test password show/hide toggle
- [ ] Test logout functionality
- [ ] Verify session persists on page refresh
- [ ] Test protected route redirection
- [ ] Test on mobile devices
- [ ] Test with different browsers
- [ ] Verify error messages display
- [ ] Check loading states
- [ ] Test keyboard navigation
