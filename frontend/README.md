# Technical Test Frontend

This is a Next.js application that replicates the exact UI shown in the Technical Test requirements.

## Features

- **Form Section**: Add/Edit single record form with all required fields
- **Table Section**: Display list of records with pagination
- **Responsive Design**: Works on both desktop and mobile devices
- **Modern UI**: Built with Tailwind CSS for clean, professional appearance

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **UI Components**: Headless UI

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/
│   ├── globals.css          # Global styles and Tailwind imports
│   ├── layout.tsx           # Root layout component
│   └── page.tsx             # Main page component with form and table
```

## Components

### Main Page (`page.tsx`)
- **Form Section**: Contains input fields for First Name, Last Name, Phone, Email, Address, State, District, City, and Zip Code
- **Table Section**: Displays records with columns for Action, First Name, Last Name, Phone, Email, Address, City, and Zip
- **Pagination**: Shows entries per page selector and navigation controls

### Features
- Form validation and state management
- Responsive grid layout
- Hover effects and focus states
- Professional styling with shadows and borders

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Customization

The application can be easily customized by:
- Modifying the `formData` state in `page.tsx`
- Updating the `records` array with new data
- Adjusting Tailwind classes for different styling
- Adding new form fields or table columns

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
