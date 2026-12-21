# Atlas Mobile Migration Plan

## Project Overview
**From:** Atlas Web (Next.js 16.4.6, React 19, Redux Toolkit, Tailwind CSS, App Router)  
**To:** Atlas Mobile (React Native 0.74+, Expo SDK 51+, TypeScript)

## Phase 1: Project Setup
1. ✅ Install Expo with blank template
2. Configure NativeWind (Tailwind for React Native)
3. Set up TypeScript path aliases
4. Create directory structure

## Phase 2: Core Architecture
- Navigation: React Navigation with Bottom Tabs + Stack
- State: Redux Toolkit with AsyncStorage persistence
- i18n: i18next with RTL support
- Styling: NativeWind + custom theme

## Phase 3: Feature Migration Priority
1. Authentication flow (Phone/OTP login)
2. Product catalog & search
3. Shopping cart
4. Checkout & payments
5. Order tracking
6. User dashboard

## Technology Mapping

| Web (Next.js) | Mobile (React Native) |
|---------------|----------------------|
| App Router | expo-router or React Navigation |
| Tailwind CSS | nativewind |
| Radix UI | react-native-paper / native components |
| next-intl | i18next |
| cookies-next | expo-secure-store |
| next/image | expo-image |

## API Integration
- Backend: Atlas API on port 3132
- Same axios client configuration
- Secure token storage for auth

## Next Steps
1. Install dependencies
2. Create navigation structure
3. Migrate type definitions
4. Build core components