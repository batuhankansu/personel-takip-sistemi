# UI Components

Mobile-first components for one-hand usage.

## Components

### Button (`components/ui/Button.tsx`)
Large CTA button optimized for mobile:
- Minimum height: 56px (lg size)
- Full width by default
- Loading state with spinner
- Variants: primary, secondary, danger, outline
- Active scale animation

### Skeleton (`components/ui/Skeleton.tsx`)
Skeleton loaders instead of spinners:
- `Skeleton` - Base skeleton component
- `SkeletonCard` - Card skeleton
- `SkeletonList` - List of card skeletons
- `SkeletonButton` - Button skeleton
- `SkeletonHeader` - Header skeleton

### BottomNav (`components/layout/BottomNav.tsx`)
Bottom navigation for one-hand usage:
- Fixed at bottom
- Large touch targets
- Active state indicators
- Safe area insets support

### MobileLayout (`components/layout/MobileLayout.tsx`)
Layout wrapper with bottom navigation:
- Padding for bottom nav
- Configurable nav items
- Safe area support

## Usage

```tsx
import { Button } from "@/components/ui/Button"
import { SkeletonList } from "@/components/ui/Skeleton"
import { MobileLayout } from "@/components/layout/MobileLayout"

export default function Page() {
  return (
    <MobileLayout>
      <Button>Large CTA</Button>
      <SkeletonList count={3} />
    </MobileLayout>
  )
}
```
