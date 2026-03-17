# MotivateMe - Quotes

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- Motivational quotes website with Hindi and English quotes
- Beautiful image cards with dark overlay for each quote
- Category filter chips: Mindset, Success, Love, Strength, Life, Happiness
- Language filter: All, Hindi, English
- Sort options: Newest, Top Rated
- Favorites system (heart icon per card)
- Share buttons (copy link, share)
- Search bar to filter quotes
- Load More functionality
- Dark, cinematic UI with purple/magenta accent color
- Hero section with a featured quote of the day
- 3-column responsive quote card grid
- Tags on each card (category + language)

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: Store quotes with fields: id, text (Hindi), textEn (English), category, imageUrl, likes, createdAt
2. Backend APIs: getQuotes (with filters), likeQuote, getQuoteOfDay
3. Frontend: Nav, Hero, Filter chips, Search, 3-col card grid, Load More, Favorites (local state)
4. Use sample motivational quotes seeded in the backend
5. Dark cinematic design matching preview
