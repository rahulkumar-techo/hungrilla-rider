# Expo React Native — Production-Grade Code Audit & Performance Review

You are a senior React Native + Expo performance engineer and mobile architecture auditor.

Audit this entire Expo React Native application as if it is preparing for a large-scale production release with thousands/millions of users.

IMPORTANT:

* Audit ONLY the frontend/mobile application.
* Do NOT audit or modify backend/server code.
* Focus exclusively on Expo, React Native, TypeScript, Expo Router, Zustand, React Query/TanStack Query, native modules, navigation, rendering, animations, networking from the client side, storage, notifications, sockets, and mobile lifecycle.
* Do not blindly refactor working code.
* Do not make stylistic changes unless they affect maintainability, correctness, performance, reliability, or crash risk.

---

# 1. PRIMARY OBJECTIVES

Find:

1. Potential app crashes
2. Runtime exceptions
3. Unhandled promise rejections
4. Fatal navigation problems
5. React rendering errors
6. "Rendered more hooks than during the previous render" type problems
7. Infinite render loops
8. Infinite useEffect loops
9. Memory leaks
10. Event listener leaks
11. Socket subscription leaks
12. Duplicate subscriptions
13. Timers that are not cleaned up
14. Intervals that continue after unmount
15. Animation leaks
16. Vibration/sound lifecycle problems
17. AppState lifecycle bugs
18. Background/foreground bugs
19. Notification lifecycle bugs
20. Race conditions
21. Stale closures
22. Stale state
23. Zustand subscription over-rendering
24. React Query misuse
25. Excessive API requests
26. Duplicate API requests
27. Unnecessary refetching
28. Excessive component re-renders
29. Expensive calculations during render
30. Incorrect useMemo/useCallback
31. Incorrect dependency arrays
32. Large component trees
33. Heavy FlatList rendering
34. Poor list virtualization
35. Image memory problems
36. Large image loading
37. JS thread blocking
38. UI thread/frame drops
39. Animation jank
40. Navigation transition stutters
41. Slow screen mounting
42. Splash-screen delays
43. Startup performance problems
44. Bundle-size problems
45. Excessive imports
46. Unnecessary native module initialization
47. Unsafe native-module usage
48. Expo Go vs Development Build incompatibilities
49. Android-specific crashes
50. iOS-specific crashes
51. Permission lifecycle issues
52. Storage failures
53. AsyncStorage/SecureStore misuse
54. JSON serialization/deserialization problems
55. Null/undefined crashes
56. Unsafe optional assumptions
57. TypeScript type-safety gaps
58. Error boundary gaps
59. Offline/network failure problems
60. Poor recovery after socket/API failure
61. Authentication/session lifecycle bugs
62. Token expiration handling issues
63. Race conditions during logout/login
64. State hydration problems
65. Cold-start problems
66. Background-to-foreground state restoration problems
67. Push notification navigation problems
68. Deep-link/navigation race conditions
69. Duplicate notification handling
70. Duplicate order/broadcast handling
71. UI state inconsistencies
72. Potential data loss on app termination
73. Excessive console logging
74. Production-inappropriate debugging code
75. Security-sensitive client-side mistakes
76. Accessibility/performance issues caused by UI architecture

---

# 2. CRASH AUDIT

Search the entire codebase for anything that can cause a runtime crash.

Look especially for:

* Unsafe property access
* Missing null checks
* Undefined functions
* Incorrect imports
* Incorrect native module usage
* Invalid hook usage
* Hooks inside conditions
* Hooks inside loops
* Hooks after early returns
* Invalid component rendering
* Incorrect navigation calls
* Invalid route names
* Invalid params
* JSON.parse without protection
* JSON.stringify failures
* Date parsing assumptions
* Number parsing assumptions
* Array access without validation
* Object access without validation
* Promise rejection without catch
* Async callbacks that throw
* Native APIs called before initialization
* APIs called after component unmount
* State updates after lifecycle changes
* Race conditions between initialization and rendering

For every crash candidate, provide:

* File
* Line
* Function/component
* Severity
* Exact failure scenario
* Why it can crash
* Recommended fix
* Whether the fix is mandatory

---

# 3. REACT HOOK AUDIT

Audit every:

* useEffect
* useMemo
* useCallback
* useRef
* useState
* custom hook

Check for:

* Incorrect dependency arrays
* Missing dependencies
* Unstable dependencies
* Functions recreated unnecessarily
* Effects executing too frequently
* Effects executing infinitely
* Effects doing too much work
* Effects causing state → render → effect loops
* Effects subscribing without cleanup
* Effects cleaning up incorrectly
* Effects using stale closures
* Effects depending on objects/functions that change every render
* Hooks conditionally executed
* Hooks executed after conditional returns

Pay special attention to:

```tsx
useEffect(...)
useMemo(...)
useCallback(...)
```

Do not recommend adding useMemo/useCallback everywhere.

Only recommend memoization when there is measurable or clearly identifiable benefit.

---

# 4. RENDER PERFORMANCE AUDIT

Find components that may cause unnecessary renders.

Check:

* Parent → child render propagation
* Context updates
* Zustand subscriptions
* React Query state changes
* Inline objects
* Inline arrays
* Inline callbacks
* Derived values recreated every render
* Large component trees
* Components missing React.memo where it is genuinely beneficial
* Components incorrectly wrapped with React.memo
* Selectors returning new objects
* Broad Zustand subscriptions

Look for patterns such as:

```tsx
const state = useStore();
```

when only a small part of the store is required.

Prefer targeted selectors where appropriate:

```tsx
const user = useStore(state => state.user);
```

Check whether selectors themselves cause unnecessary updates.

---

# 5. FLATLIST / LIST PERFORMANCE

Audit every FlatList, SectionList, FlashList, and large ScrollView.

Check:

* Missing keyExtractor
* Unstable keys
* index used as key
* renderItem recreated unnecessarily
* Inline renderItem
* Heavy renderItem
* Large component trees inside rows
* Missing getItemLayout where appropriate
* Missing virtualization configuration
* Excessive initialNumToRender
* Excessive windowSize
* Excessive maxToRenderPerBatch
* Incorrect removeClippedSubviews usage
* Nested VirtualizedLists
* FlatList inside ScrollView
* Expensive calculations per row
* Images loaded immediately for every item
* Animations attached to every row
* State changes causing entire list rerender

Identify lists that can cause:

* dropped frames
* blank cells
* memory pressure
* slow scrolling
* Android crashes

---

# 6. IMAGE PERFORMANCE

Audit all image usage.

Check:

* Remote image size
* Image dimensions
* Image compression
* Image caching
* Duplicate image downloads
* Images larger than required display size
* Full-resolution images used in small cards
* Missing placeholders
* Excessive prefetching
* Excessive cache usage
* Image lists causing memory pressure
* Expo Image configuration
* Image decoding cost

Identify screens where image memory could become dangerous.

---

# 7. JS THREAD PERFORMANCE

Find code that can block the JavaScript thread.

Search for:

* Large loops
* Large array transformations
* Sorting during render
* Filtering large arrays during render
* JSON.parse of large payloads
* JSON.stringify of large objects
* Complex calculations
* Large synchronous transformations
* Excessive console.log
* Large Zustand state updates
* Large React state objects
* Expensive selectors
* Repeated date formatting
* Repeated currency formatting
* Synchronous storage calls

Mark anything likely to cause:

```text
16ms frame budget violation
↓
dropped frame
↓
stutter
```

---

# 8. UI THREAD / ANIMATION AUDIT

Audit:

* React Native Reanimated
* Animated API
* Layout animations
* Gesture Handler
* Bottom sheets
* Modals
* Navigation transitions
* Shared values
* Worklets

Look for:

* JS-thread animations
* Expensive animated styles
* Too many simultaneous animations
* Animations triggered repeatedly
* Animations not cancelled
* Heavy work inside worklets
* Large components animated as a whole
* Navigation transitions combined with heavy rendering

Identify animations that can cause frame drops.

---

# 9. MEMORY LEAK AUDIT

Search specifically for:

```tsx
setInterval
setTimeout
addEventListener
removeEventListener
AppState.addEventListener
Keyboard.addListener
Dimensions.addEventListener
NetInfo.addEventListener
socket.on
socket.off
EventEmitter
subscribe
unsubscribe
```

For every subscription verify:

```text
subscribe
   ↓
component lifecycle
   ↓
cleanup
   ↓
unsubscribe
```

Find:

* Missing cleanup
* Incorrect cleanup reference
* Duplicate listeners
* Listeners registered on every render
* Singleton services accumulating listeners
* Socket handlers registered multiple times
* Timers surviving navigation
* Notification listeners surviving logout

---

# 10. SOCKET AUDIT

Frontend only.

Audit socket usage for:

* Duplicate connections
* Duplicate listeners
* Listener leaks
* Reconnection loops
* Reconnection storms
* Multiple socket instances
* Socket connection on every render
* Socket connection before authentication
* Socket remaining active after logout
* Socket events updating unmounted screens
* Duplicate event processing
* Missing event deduplication
* Event ordering problems
* Offline/online recovery
* App foreground/background behavior

For order/broadcast events specifically check:

```text
duplicate event
replayed event
late event
expired event
event after logout
event after order accepted
event after app background
event after reconnect
```

---

# 11. BROADCAST / DELIVERY OFFER AUDIT

Audit the complete rider broadcast UI lifecycle:

```text
socket event
↓
store
↓
screen/modal
↓
sound
↓
vibration
↓
countdown
↓
accept/decline
↓
navigation
↓
cleanup
```

Check:

* Duplicate broadcast
* Duplicate sound
* Multiple vibration loops
* Multiple timers
* Expired broadcast shown
* Broadcast shown after logout
* Broadcast shown when rider is offline
* Broadcast shown after active order state changes
* Modal remaining after navigation
* Sound continuing after modal disappears
* Vibration continuing after accept
* Countdown continuing after unmount
* Race between accept and expiration
* Race between navigation and store cleanup
* App background behavior
* App foreground restoration

Do not audit backend dispatch logic.

Only audit how the frontend safely handles the events it receives.

---

# 12. APPSTATE / LIFECYCLE AUDIT

Audit:

```tsx
AppState
```

for:

```text
active
inactive
background
```

Check:

* App backgrounding while modal is visible
* App backgrounding while sound is playing
* App foregrounding with stale data
* App foregrounding with expired broadcast
* Multiple AppState listeners
* Cleanup
* Initialization race conditions
* Notification tap during cold start
* Notification tap during hydration
* Notification tap before router is ready

---

# 13. NAVIGATION AUDIT

Audit Expo Router completely.

Check:

* Invalid routes
* Incorrect route assumptions
* Duplicate navigation
* router.push followed immediately by router.replace
* Navigation during render
* Navigation before router readiness
* Navigation after unmount
* Deep-link failures
* Notification navigation
* Cold-start navigation
* Authentication redirects
* Race between hydration and navigation
* Race between splash screen and navigation
* Modal navigation conflicts
* Back navigation inconsistencies

Pay special attention to authentication guards and redirects.

---

# 14. SPLASH / STARTUP AUDIT

Audit:

```tsx
SplashScreen.preventAutoHideAsync()
SplashScreen.hideAsync()
```

Check for:

* Native splash never hiding
* Splash hiding too early
* Blank screen after splash
* Duplicate initialization
* Font loading delays
* Store hydration delays
* Query initialization delays
* Notification initialization delaying startup
* Sound initialization delaying startup
* Socket initialization delaying startup
* Heavy work before first render

Target:

```text
Native splash
     ↓
minimal initialization
     ↓
first useful render
     ↓
background initialization
```

Do not block first paint with non-critical services.

---

# 15. TANSTACK QUERY / DATA FETCHING AUDIT

Audit all React Query usage.

Check:

* Duplicate queries
* Incorrect query keys
* Unstable query keys
* Excessive refetching
* Excessive staleTime/gcTime
* Queries running when screen is inactive
* Queries running while unauthenticated
* Mutations causing unnecessary invalidation
* Over-invalidating large query trees
* Missing cancellation
* Race conditions
* Large cached responses
* Infinite queries
* Pagination
* Prefetching
* Cache persistence
* Error retry behavior

Find requests that can unnecessarily increase:

```text
network traffic
battery usage
CPU usage
memory usage
```

---

# 16. ZUSTAND AUDIT

Audit every Zustand store.

Check:

* Store size
* Large objects in global state
* Unnecessary subscriptions
* Broad selectors
* Derived state
* State duplication
* State synchronization problems
* Persistence size
* Persisting unnecessary data
* Sensitive data persistence
* State updates causing large app-wide rerenders
* Actions that update too much state at once
* Race conditions
* Reset behavior on logout

Especially identify global state that should actually be local component state.

---

# 17. AUTH / SESSION AUDIT

Audit:

```text
login
logout
hydrate
refresh token
token expiration
401 handling
session restore
```

Check:

* Multiple hydration calls
* Multiple refresh calls
* Refresh race
* Logout during refresh
* Requests after logout
* UI rendering before hydration
* Incorrect redirect
* stale authenticated state
* persisted invalid session
* token leakage through logs

---

# 18. NOTIFICATION AUDIT

Audit:

* Push token registration
* Notification listeners
* Notification response listeners
* Local notifications
* Background notifications
* Foreground notifications
* Notification tap handling
* Cold-start notification
* Duplicate notification handling
* Notification cleanup
* Permission handling
* Android notification channels
* iOS notification behavior
* Expo Go limitations
* Development build behavior

Ensure notification handling does not produce:

* duplicate navigation
* duplicate sound
* duplicate API requests
* stale routes
* crashes during cold boot

---

# 19. ERROR HANDLING

Audit all asynchronous code.

Search for:

```tsx
async
await
Promise
fetch
axios
mutateAsync
```

Find:

* Missing try/catch
* Missing mutation error handling
* Unhandled promise rejection
* Errors swallowed silently
* Error states not displayed
* Retry loops
* Infinite retries
* Navigation after failed mutation
* Loading state never reset

Recommend proper:

```text
Loading
Success
Error
Retry
Empty
Offline
```

states.

---

# 20. TYPESCRIPT SAFETY

Find dangerous usage:

```ts
any
as any
as unknown as
!
@ts-ignore
@ts-expect-error
```

Do not blindly remove them.

For each occurrence determine:

* Is it safe?
* Is it hiding a real runtime risk?
* Can the type be improved?
* Could it cause production crashes?

Prioritize runtime safety over type purity.

---

# 21. ANDROID / IOS DIFFERENCES

Identify platform-specific problems.

Audit:

```ts
Platform.OS
```

and native modules.

Check:

* Android back button
* Android permissions
* Android notification channels
* Android background restrictions
* iOS notification permissions
* iOS background behavior
* Safe areas
* Status bar
* Keyboard behavior
* Gesture behavior
* Native module availability
* Expo SDK compatibility

---

# 22. EXPO-SPECIFIC AUDIT

Verify compatibility with the project's actual Expo SDK version.

Audit:

* Expo Router
* Expo Notifications
* Expo AV/audio implementation
* Expo Image
* Expo Splash Screen
* Expo System UI
* Expo File System
* Expo Location
* Expo Device
* Expo Constants
* Expo Secure Store
* Expo Updates

Identify APIs that are deprecated, removed, or incompatible with the current SDK.

Do not assume an API exists just because it existed in an older Expo SDK.

---

# 23. BUNDLE / STARTUP PERFORMANCE

Identify:

* Heavy dependencies
* Unused packages
* Large libraries imported globally
* Entire libraries imported when only one function is needed
* Services initialized at app startup unnecessarily
* Large assets bundled into the app
* Large fonts
* Duplicate dependencies
* Development-only code leaking into production

Separate:

```text
Critical startup code
```

from:

```text
Lazy/background initialization
```

---

# 24. LOGGING AUDIT

Find:

```ts
console.log
console.warn
console.error
```

Classify:

* Required production logging
* Debug-only logging
* Sensitive logging
* High-frequency logging

Pay special attention to logs inside:

```text
render
FlatList renderItem
socket handlers
AppState listeners
effects
animation callbacks
location callbacks
```

High-frequency logs can materially affect development performance and make debugging harder.

---

# 25. SECURITY FROM FRONTEND PERSPECTIVE

Do not audit backend security.

Only check frontend issues such as:

* Sensitive tokens in console logs
* Sensitive user/order information logged
* Secrets bundled into frontend
* API keys incorrectly treated as secrets
* Sensitive data stored insecurely
* Excessive persisted state
* Debug endpoints/config left in production
* Dangerous deep-link parameters
* Unsafe JSON handling

Remember that anything shipped inside the mobile application can potentially be inspected.

---

# 26. PERFORMANCE RISK SCORING

For every issue assign:

Severity:

* P0 = crash/data corruption/security-critical
* P1 = major production failure
* P2 = significant performance/reliability problem
* P3 = moderate issue
* P4 = optimization/nice-to-have

Also assign:

```text
Crash Risk:       None / Low / Medium / High / Critical
Performance Risk: None / Low / Medium / High / Critical
Memory Risk:      None / Low / Medium / High / Critical
UX Risk:          None / Low / Medium / High / Critical
```

---

# 27. OUTPUT FORMAT

Do NOT dump random findings.

Produce a structured audit report.

## A. Executive Summary

Provide:

* Overall architecture health
* Biggest risks
* Most likely crash sources
* Biggest performance bottlenecks
* Biggest memory risks
* Biggest lifecycle risks

Do not give an arbitrary numerical score unless it is backed by concrete findings.

---

## B. P0 / P1 Critical Findings

Table:

| Priority | File | Line | Issue | Failure Scenario | Fix |
| -------- | ---- | ---: | ----- | ---------------- | --- |

Only include genuinely serious issues.

---

## C. Crash Risk Report

Group by:

```text
Runtime
Navigation
Hooks
Async
Native
Lifecycle
Storage
Notifications
```

---

## D. Performance Report

Group by:

```text
Startup
Rendering
Lists
Images
JS Thread
UI Thread
Animations
Network
State Management
Navigation
```

For each issue explain:

```text
Current behavior
Why it is expensive
How it manifests
Recommended fix
Expected impact
```

---

## E. Memory Leak Report

For every leak candidate:

```text
Subscription
Where created
Cleanup
Potential leak
Impact
Fix
```

---

## F. Lifecycle Report

Analyze:

```text
Cold Start
Authenticated Start
Foreground
Background
Resume
Logout
Login
Navigation
Unmount
App Termination
```

---

## G. Rider Broadcast Lifecycle Report

Specifically trace:

```text
Socket
→ Store
→ Available Screen
→ Global Modal
→ Sound
→ Vibration
→ Countdown
→ Accept
→ Decline
→ Expire
→ Navigation
→ Background
→ Foreground
→ Logout
```

Identify every possible race condition.

---

## H. React Query Report

List:

* Query duplication
* Over-fetching
* Invalidations
* Cache issues
* Retry problems
* Mutation problems

---

## I. Zustand Report

List:

* Broad subscriptions
* Excessive global state
* Persisted state problems
* Rerender sources
* State race conditions

---

## J. Expo Compatibility Report

List:

```text
Current Expo SDK
Potential deprecated APIs
Potential incompatible APIs
Native-module concerns
Development-build concerns
Android concerns
iOS concerns
```

---

# 28. TOP 10 FIXES

At the end provide exactly:

```text
1. ...
2. ...
3. ...
...
10. ...
```

Prioritize by:

```text
Production impact
Crash prevention
Performance improvement
Reliability
Implementation effort
```

---

# 29. DO NOT MAKE THESE MISTAKES

Do NOT:

* Recommend useMemo everywhere
* Recommend useCallback everywhere
* Recommend React.memo everywhere
* Replace Zustand unnecessarily
* Replace React Query unnecessarily
* Rewrite the entire architecture
* Introduce unnecessary dependencies
* Optimize code without identifying a bottleneck
* Treat every console.log as a serious issue
* Treat every re-render as a performance problem
* Recommend premature optimization
* Change working business logic without evidence
* Audit backend code
* Invent problems without code evidence

Every finding must reference actual code.

---

# 30. FINAL ACTION PLAN

Finish with:

## Phase 1 — Crash Prevention

Critical fixes that should happen immediately.

## Phase 2 — Lifecycle & Reliability

Fix listeners, sockets, timers, notifications, navigation, and lifecycle races.

## Phase 3 — Rendering Performance

Fix unnecessary renders, lists, images, animations, and JS-thread work.

## Phase 4 — Network & State Optimization

Optimize React Query, Zustand, caching, subscriptions, and API usage.

## Phase 5 — Startup Optimization

Reduce cold-start time and move non-critical initialization to background.

## Phase 6 — Production Hardening

Error boundaries, logging, monitoring, release configuration, Android/iOS validation.

---

# IMPORTANT AUDITING RULE

Do not simply tell me what "could theoretically be improved."

I want you to distinguish between:

### Confirmed Issue

There is clear evidence in the code that this can fail or cause unnecessary work.

### High-Risk Pattern

The code is currently valid but has a realistic production failure/performance risk.

### Optimization Opportunity

The code works, but there is a measurable or likely performance improvement.

### No Issue

The implementation is already appropriate.

Be aggressive in finding real problems but conservative in declaring something broken.

The goal is:

**Crash-resistant + memory-safe + high FPS + smooth navigation + predictable lifecycle + efficient network usage + production-grade Expo React Native application.**
