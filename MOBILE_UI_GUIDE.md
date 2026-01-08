# Mobile-First UI Design Guide

## Design Principles

### 1. One-Hand Usage
All interactive elements are positioned for easy one-hand operation:
- **Primary actions** at bottom (thumb-reachable)
- **Large buttons** (min 56px height)
- **Bottom navigation** for main navigation
- **Full-width buttons** for easy tapping

### 2. Large CTA Buttons
- Minimum height: **56px** (Apple HIG recommendation)
- Full width by default
- Clear visual hierarchy
- Loading states with text
- Active feedback (scale animation)

### 3. Bottom Navigation
- Fixed at bottom of screen
- 4-5 main navigation items
- Large touch targets (min 44x44px)
- Active state indicators
- Safe area insets support

### 4. Skeleton Loaders
- Replace spinners for better UX
- Context-aware (matches content structure)
- Smooth animations
- Better perceived performance

## Component Specifications

### Button Component
```tsx
// Large CTA button
<Button size="lg" fullWidth>
  Giriş Yap
</Button>

// Specifications:
// - Height: 56px (min-h-[56px])
// - Padding: py-4 px-6
// - Font size: text-lg
// - Border radius: rounded-xl
// - Full width by default
```

### Skeleton Component
```tsx
// Card skeleton
<SkeletonCard />

// List skeleton
<SkeletonList count={5} />

// Button skeleton
<SkeletonButton />
```

### Bottom Navigation
```tsx
// Fixed bottom navigation
<BottomNav items={[
  { href: "/employee", label: "Ana Sayfa", icon: <HomeIcon /> },
  { href: "/employee/attendance", label: "Yoklama", icon: <ClockIcon /> },
  // ...
]} />
```

## Page Layouts

### Login Page
```
┌─────────────────────┐
│   Logo/Header       │
│                     │
│  ┌───────────────┐  │
│  │ Email Input   │  │ (py-4 - large)
│  └───────────────┘  │
│  ┌───────────────┐  │
│  │ Password Input│  │ (py-4 - large)
│  └───────────────┘  │
│  ┌───────────────┐  │
│  │  Giriş Yap    │  │ (56px height)
│  └───────────────┘  │
└─────────────────────┘
```

### Employee Page
```
┌─────────────────────┐
│  Header Card        │
│                     │
│  Attendance Card    │
│  - Check-in time    │
│  - Check-out time   │
│  - Total hours      │
│                     │
│  ┌───────────────┐  │
│  │  Giriş Yap    │  │ (56px - primary CTA)
│  └───────────────┘  │
│                     │
│  Quick Stats        │
│  [Week] [Month]     │
│                     │
│ ┌─────────────────┐ │
│ │  Ana  Yok  Özet │ │ (Bottom Nav)
│ └─────────────────┘ │
└─────────────────────┘
```

### Manager Page
```
┌─────────────────────┐
│  Header             │
│  "Personeller"      │
│                     │
│  Search Bar         │
│                     │
│  Employee Card      │
│  [Avatar] Name      │
│  Position           │
│                     │
│  Employee Card      │
│  [Avatar] Name      │
│  Position           │
│                     │
│ ┌─────────────────┐ │
│ │ Per Yok Rap     │ │ (Bottom Nav)
│ └─────────────────┘ │
└─────────────────────┘
```

## Color System

### Primary Colors
- `primary-50` - Light background
- `primary-100` - Light accent
- `primary-600` - Main color (buttons, links)
- `primary-700` - Hover state
- `primary-800` - Active state

### Status Colors
- `green-50/100/700` - Success/Active
- `red-50/100/700` - Danger/Error
- `yellow-50/100/700` - Warning
- `gray-50/100/700` - Neutral

## Typography Scale

- **2xl** (24px) - Page titles
- **xl** (20px) - Section titles
- **lg** (18px) - Large text (buttons)
- **base** (16px) - Body text
- **sm** (14px) - Secondary text
- **xs** (12px) - Labels, badges

## Spacing System

- **4px** - xs (gap-1)
- **8px** - sm (gap-2)
- **12px** - md (gap-3)
- **16px** - lg (gap-4, p-4)
- **24px** - xl (gap-6, p-6)
- **32px** - 2xl (gap-8, p-8)

## Touch Target Guidelines

| Element | Minimum Size | Our Size |
|---------|-------------|----------|
| Button | 44x44px | 56px height |
| Icon | 44x44px | 48x48px |
| Nav Item | 44x44px | Full width flex |
| Input | 44px height | 56px height (py-4) |

## Responsive Breakpoints

- **Mobile First** - Default styles
- **sm:** 640px - Small tablets
- **md:** 768px - Tablets
- **lg:** 1024px - Desktop (not used in mobile-first design)

## Animation Guidelines

### Button Interactions
- **Hover:** Color change
- **Active:** Scale 0.95 (active:scale-95)
- **Transition:** All 150ms

### Skeleton Loaders
- **Animation:** Pulse (animate-pulse)
- **Duration:** 2s infinite
- **Easing:** ease-in-out

## Accessibility

### Color Contrast
- Text on white: WCAG AA compliant
- Buttons: High contrast
- Status colors: Accessible

### Touch Targets
- All interactive elements: min 44x44px
- Spacing between targets: min 8px
- Large buttons: 56px height

### Screen Readers
- Semantic HTML
- ARIA labels where needed
- Proper heading hierarchy

## Best Practices

1. **Always use full-width buttons** for primary actions
2. **Use skeleton loaders** instead of spinners
3. **Keep bottom navigation** consistent across pages
4. **Large touch targets** for all interactive elements
5. **Clear visual hierarchy** with spacing and typography
6. **Safe area insets** for bottom navigation
7. **Loading states** for all async operations

## Testing Checklist

- [ ] One-hand usage comfortable
- [ ] All buttons easily tappable
- [ ] Bottom navigation accessible
- [ ] Skeleton loaders show correctly
- [ ] Safe areas respected
- [ ] Touch targets meet minimum size
- [ ] Color contrast accessible
- [ ] Animations smooth
- [ ] Loading states clear
- [ ] Error states handled

---

**Design System:** Mobile-First, One-Hand Optimized
