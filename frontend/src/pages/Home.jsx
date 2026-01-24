import { Link } from 'react-router-dom'
import { 
  BarChart3, 
  FileText, 
  Shield, 
  Zap, 
  Users, 
  Star, 
  ArrowRight,
  CheckCircle,
  Clock,
  Target,
  TrendingUp,
  Award
} from 'lucide-react'

const Home = () => {
  const features = [
    {
      icon: <BarChart3 className="h-8 w-8" />,
      title: "AI-Powered Analysis",
      description: "Get comprehensive resume analysis using advanced AI technology to identify strengths and areas for improvement."
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: "Instant Results",
      description: "Receive detailed feedback and recommendations within seconds of uploading your resume."
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Secure & Private",
      description: "Your documents are processed securely with enterprise-grade encryption and privacy protection."
    },
    {
      icon: <Target className="h-8 w-8" />,
      title: "ATS Optimization",
      description: "Optimize your resume for Applicant Tracking Systems to increase your chances of getting noticed."
    },
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: "Career Insights",
      description: "Get valuable insights about industry trends and what employers are looking for in your field."
    },
    {
      icon: <Award className="h-8 w-8" />,
      title: "Professional Tips",
      description: "Receive expert recommendations to enhance your professional presentation and marketability."
    }
  ]

  const stats = [
    { number: "10K+", label: "Resumes Analyzed" },
    { number: "95%", label: "User Satisfaction" },
    { number: "50+", label: "Industries Covered" },
    { number: "24/7", label: "Available Support" }
  ]

  const benefits = [
    "Identify keyword gaps and ATS compatibility issues",
    "Get suggestions for better formatting and structure",
    "Receive personalized recommendations for improvement",
    "Compare your resume against industry standards",
    "Access detailed scoring and feedback reports"
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Transform Your
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                {" "}Resume{" "}
              </span>
              with AI
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Get professional resume analysis powered by artificial intelligence. 
              Optimize your CV for ATS systems, improve your chances of landing interviews, 
              and accelerate your career growth.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/analyze"
                className="group bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
              >
                <span>Start Analyzing</span>
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="#features"
                className="text-gray-700 hover:text-blue-600 font-semibold text-lg transition-colors"
              >
                Learn More ↓
              </Link>
            </div>
          </div>
        </div>
        
        {/* Background decoration */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute bottom-20 left-10 w-72 h-72 bg-indigo-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for Career Success
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our AI-powered platform provides everything you need to create a standout resume 
              that gets noticed by employers and passes through ATS systems.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100"
              >
                <div className="text-blue-600 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Why Choose Our Resume Analyzer?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Our advanced AI technology provides comprehensive analysis that helps you 
                create resumes that stand out in today's competitive job market.
              </p>
              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <CheckCircle className="h-6 w-6 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-lg">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-8 text-white">
                <div className="flex items-center space-x-3 mb-6">
                  <FileText className="h-8 w-8" />
                  <h3 className="text-2xl font-bold">Sample Analysis</h3>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>ATS Compatibility</span>
                    <span className="font-bold">92%</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div className="bg-white h-2 rounded-full" style={{width: '92%'}}></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Keyword Optimization</span>
                    <span className="font-bold">85%</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div className="bg-white h-2 rounded-full" style={{width: '85%'}}></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Format & Structure</span>
                    <span className="font-bold">96%</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div className="bg-white h-2 rounded-full" style={{width: '96%'}}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Transform Your Career?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who have improved their resumes and 
            accelerated their career growth with our AI-powered analysis.
          </p>
          <Link
            to="/analyze"
            className="inline-flex items-center space-x-2 bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            <BarChart3 className="h-5 w-5" />
            <span>Get Started Now</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <FileText className="h-8 w-8 text-blue-400" />
                <span className="text-2xl font-bold">Resume Analyzer</span>
              </div>
              <p className="text-gray-400">
                AI-powered resume analysis for career success.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Features</h3>
              <ul className="space-y-2 text-gray-400">
                <li>AI Analysis</li>
                <li>ATS Optimization</li>
                <li>Career Insights</li>
                <li>Professional Tips</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Connect</h3>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors">
                  <Users className="h-5 w-5" />
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors">
                  <Star className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Resume Analyzer. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
