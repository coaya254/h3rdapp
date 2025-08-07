# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
# H3Rd - Women's Civic Engagement Platform

## 🎯 Mission
Empowering Gen Z Kenyan women through anonymous civic engagement, education, and community building.

## 🚀 Features
- **Anonymous UUID Authentication** - No email/phone required
- **LoudHER** - Share civic stories anonymously
- **Gamification** - Earn XP and badges
- **Civic Education** - Learn your rights
- **Promise Tracker** - Hold leaders accountable
- **Connect** - Find organizations and resources
- **HERitage** - Learn from women leaders
- **VibeCheck** - Community mood tracking
- **Nia AI Assistant** - Get instant help
- **Bilingual** - English and Kiswahili

## 🛠️ Tech Stack
- React + TypeScript
- Vite + PWA
- Tailwind CSS
- LocalStorage for data persistence

## 📦 Installation

\`\`\`bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build:prod
\`\`\`

## 🌍 Deployment

### Deploy to Netlify:
1. Build the app: `npm run build`
2. Deploy the `dist` folder to Netlify

### Deploy to Vercel:
1. Connect GitHub repo
2. Auto-deploys on push

## 📱 PWA Installation
The app can be installed on mobile devices:
1. Open in Chrome/Safari
2. Click "Add to Home Screen"
3. App works offline

## 🔐 Privacy & Security
- Anonymous UUID-based authentication
- No personal data collection
- All data stored locally
- No tracking without consent

## 📄 License
MIT License - Free to use and modify

## 🤝 Contributing
Contributions welcome! Please read contributing guidelines.

## 📞 Support
For support, email: support@h3rd.ke