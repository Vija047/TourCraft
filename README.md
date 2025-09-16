# Interactive Product Tour Platform

A comprehensive platform for creating, managing, and sharing interactive product tours. This application allows users to build guided tours with multimedia content, annotations, and step-by-step instructions to showcase products or features effectively.

## 🌟 Features

### Core Functionality
- **Interactive Tour Creation**: Build step-by-step product tours with multimedia content
- **Rich Media Support**: Upload images, record videos, and add audio narration
- **Smart Annotations**: Add interactive hotspots and annotations to tour steps
- **Real-time Preview**: Preview tours as you build them
- **User Authentication**: Secure login and registration system
- **Tour Management**: Create, edit, delete, and organize tours
- **Public/Private Tours**: Control tour visibility and sharing options

### Advanced Features
- **Screen Recording**: Built-in screen recording for creating video tutorials
- **Responsive Design**: Works seamlessly across desktop and mobile devices
- **Tour Analytics**: Track tour engagement and completion rates
- **Export Options**: Share tours via links or embed them in websites
- **Template System**: Use pre-built templates to quickly create tours

## 🛠️ Tech Stack

### Frontend
- **React 19.1.1** - Modern UI framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **React Router DOM** - Client-side routing
- **React Hook Form** - Form handling and validation
- **Axios** - HTTP client for API calls
- **Lucide React** - Beautiful icons
- **React Hot Toast** - Elegant toast notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **TypeScript** - Type-safe server development
- **MongoDB** - NoSQL database with Mongoose ODM
- **JWT** - JSON Web Token authentication
- **Bcrypt** - Password hashing
- **Joi** - Data validation
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logging

## 📁 Project Structure

```
Interactive Product Tour Platform/
├── backend/                    # Node.js backend server
│   ├── src/
│   │   ├── config/            # Database and app configuration
│   │   ├── middleware/        # Authentication, validation, error handling
│   │   ├── models/           # MongoDB data models
│   │   ├── routes/           # API route handlers
│   │   └── index.ts          # Server entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/                   # React frontend application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── contexts/         # React contexts
│   │   ├── pages/           # Application pages/views
│   │   ├── services/        # API service layer
│   │   ├── styles/          # CSS styles
│   │   └── types/           # TypeScript type definitions
│   ├── public/              # Static assets
│   ├── package.json
│   └── vite.config.js
└── README.md                  # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or cloud instance)
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "Interactive Product Tour Platform"
   ```

2. **Set up the backend**
   ```bash
   cd backend
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file in the backend directory:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/product-tour-db
   
   # JWT
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d
   
   # Server
   PORT=5000
   NODE_ENV=development
   
   # CORS
   FRONTEND_URL=http://localhost:3000
   ```

4. **Set up the frontend**
   ```bash
   cd ../frontend
   npm install
   ```

5. **Start the development servers**
   
   Backend (from the backend directory):
   ```bash
   npm run dev
   ```
   
   Frontend (from the frontend directory):
   ```bash
   npm run dev
   ```

The application will be available at:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile

### Tour Management Endpoints
- `GET /api/tours` - Get all tours
- `GET /api/tours/:id` - Get tour by ID
- `POST /api/tours` - Create new tour
- `PUT /api/tours/:id` - Update tour
- `DELETE /api/tours/:id` - Delete tour
- `GET /api/tours/public` - Get public tours

### User Management Endpoints
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

## 🎯 Usage Guide

### Creating Your First Tour

1. **Register/Login**: Create an account or login to existing account
2. **Navigate to Dashboard**: Access your tour management dashboard
3. **Create New Tour**: Click "Create New Tour" button
4. **Add Tour Details**: Enter title, description, and basic settings
5. **Build Steps**: Add tour steps with content:
   - Upload images or record videos
   - Add text descriptions and instructions
   - Create interactive annotations
   - Set step timing and transitions
6. **Preview Tour**: Use the preview mode to test your tour
7. **Publish**: Make your tour public or keep it private
8. **Share**: Get shareable links or embed codes

### Managing Tours

- **Edit Tours**: Modify existing tours anytime
- **Duplicate Tours**: Create copies of successful tours
- **Analytics**: View engagement metrics and completion rates
- **Organization**: Use folders and tags to organize tours

## 🔧 Development

### Available Scripts

#### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run watch` - Watch mode for TypeScript compilation

#### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Style
- **TypeScript** for type safety
- **ESLint** for code linting
- **Prettier** for code formatting
- **Conventional Commits** for git commit messages

## 🚀 Deployment

### Backend Deployment
1. Build the application: `npm run build`
2. Set production environment variables
3. Deploy to your preferred platform (Heroku, DigitalOcean, AWS, etc.)

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy the `dist` folder to static hosting (Netlify, Vercel, AWS S3, etc.)
3. Configure environment variables for production API endpoints

### Environment Variables for Production
```env
# Backend
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret
NODE_ENV=production
PORT=5000

# Frontend
VITE_API_URL=https://your-backend-domain.com/api
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes and add tests
4. Commit your changes: `git commit -m 'Add some feature'`
5. Push to the branch: `git push origin feature/your-feature-name`
6. Submit a pull request

### Development Guidelines
- Follow TypeScript best practices
- Write unit tests for new features
- Update documentation for API changes
- Follow the existing code style and patterns

## 📝 License

This project is licensed under the ISC License. See the LICENSE file for details.

## 🐛 Troubleshooting

### Common Issues

**Port already in use**
```bash
# Kill process on port 5000 (backend)
npx kill-port 5000

# Kill process on port 3000 (frontend)
npx kill-port 3000
```

**MongoDB connection issues**
- Ensure MongoDB is running locally or check cloud connection string
- Verify network connectivity and firewall settings

**Build errors**
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version compatibility

## 📞 Support

For questions, issues, or feature requests:
- Create an issue on GitHub
- Check existing documentation
- Review the troubleshooting section

## 🔮 Roadmap

- [ ] Mobile app support
- [ ] Advanced analytics dashboard
- [ ] Integration with popular platforms (Slack, Teams)
- [ ] Multi-language support
- [ ] Advanced template marketplace
- [ ] Real-time collaboration features
- [ ] API webhooks for integrations

---

Built with ❤️ for creating amazing product experiences