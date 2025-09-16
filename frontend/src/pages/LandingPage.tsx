import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Monitor, Users, Zap } from 'lucide-react';

const LandingPage: React.FC = () => {
    return (
        <div className= "min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" >
        {/* Hero Section */ }
        < div className = "relative overflow-hidden" >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16" >
                <motion.div 
            initial={ { opacity: 0, y: 30 } }
    animate = {{ opacity: 1, y: 0 }
}
transition = {{ duration: 0.8 }}
className = "text-center"
    >
    <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6" >
        Create Interactive
            < span className = "text-primary-500 block" > Product Tours </span>
                </h1>
                < p className = "text-xl text-gray-600 mb-8 max-w-3xl mx-auto" >
                    Build engaging product demonstrations with our intuitive tour builder. 
              Capture screens, add annotations, and share interactive experiences that convert.
            </p>
    < div className = "flex flex-col sm:flex-row gap-4 justify-center" >
        <Link
                to="/register"
className = "bg-primary-500 hover:bg-primary-600 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
    >
    Start Creating Free
        </Link>
        < Link
to = "#demo"
className = "border border-gray-300 hover:border-gray-400 text-gray-700 px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
    >
    View Demo
        </Link>
        </div>
        </motion.div>
        </div>
        </div>

{/* Features Section */ }
<div className="py-16 bg-white" >
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" >
        <motion.div 
            initial={ { opacity: 0 } }
whileInView = {{ opacity: 1 }}
transition = {{ duration: 0.8 }}
className = "text-center mb-16"
    >
    <h2 className="text-3xl font-bold text-gray-900 mb-4" >
        Everything you need to showcase your product
            </h2>
            < p className = "text-gray-600 max-w-2xl mx-auto" >
                From screen recording to interactive annotations, we provide all the tools 
              to create compelling product demonstrations.
            </p>
    </motion.div>

    < div className = "grid md:grid-cols-2 lg:grid-cols-4 gap-8" >
    {
        [
        {
            icon: Monitor,
            title: "Screen Recording",
            description: "Capture your product workflows with built-in screen recording"
        },
        {
            icon: Play,
            title: "Interactive Tours",
            description: "Create step-by-step guided tours with annotations and highlights"
        },
        {
            icon: Users,
            title: "Easy Sharing",
            description: "Share tours via public links or embed them in your website"
        },
        {
            icon: Zap,
            title: "Fast & Simple",
            description: "Build professional tours in minutes with our intuitive editor"
        }
        ].map((feature, index) => (
            <motion.div
                key= { index }
                initial = {{ opacity: 0, y: 20 }}
whileInView = {{ opacity: 1, y: 0 }}
transition = {{ duration: 0.5, delay: index * 0.1 }}
className = "text-center p-6"
    >
    <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg mx-auto mb-4" >
        <feature.icon className="w-6 h-6 text-primary-500" />
            </div>
            < h3 className = "text-lg font-semibold text-gray-900 mb-2" >
                { feature.title }
                </h3>
                < p className = "text-gray-600" >
                    { feature.description }
                    </p>
                    </motion.div>
            ))}
</div>
    </div>
    </div>

{/* CTA Section */ }
<div className="py-16 bg-primary-500" >
    <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8" >
        <motion.div
            initial={ { opacity: 0, y: 20 } }
whileInView = {{ opacity: 1, y: 0 }}
transition = {{ duration: 0.8 }}
          >
    <h2 className="text-3xl font-bold text-white mb-4" >
        Ready to create your first tour ?
            </h2>
            < p className = "text-primary-100 text-lg mb-8" >
                Join thousands of teams using TourCraft to showcase their products.
</p>
    < Link
to = "/register"
className = "bg-white hover:bg-gray-100 text-primary-500 px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
    >
    Get Started Now
        </Link>
        </motion.div>
        </div>
        </div>
        </div>
  );
};

export default LandingPage;