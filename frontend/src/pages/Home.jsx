import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { 
  BarChart3, 
  FileText, 
  Shield, 
  Zap, 
  Users, 
  Star, 
  ArrowRight,
  CheckCircle,
  Target,
  TrendingUp,
  Award,
  Sparkles,
  Brain,
  Rocket,
  Globe,
  Play
} from 'lucide-react'

const Home = () => {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  // Redirect authenticated users to their respective dashboards
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'recruiter') {
        navigate('/recruiter-dashboard')
      } else if (user.role === 'candidate') {
        navigate('/candidate-dashboard')
      }
    }
  }, [isAuthenticated, user, navigate])

  const features = [
    {
      icon: <Brain className="h-8 w-8" />,
      title: "AI-Powered Analysis",
      description: "Advanced machine learning algorithms analyze your resume structure, content, and ATS compatibility with precision.",
      gradient: "from-purple-500 to-indigo-600"
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: "Instant Results",
      description: "Get comprehensive feedback and actionable recommendations within seconds of uploading your resume.",
      gradient: "from-yellow-500 to-orange-500"
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Enterprise Security",
      description: "Bank-level encryption and privacy protection ensure your documents remain completely secure and confidential.",
      gradient: "from-green-500 to-emerald-600"
    },
    {
      icon: <Target className="h-8 w-8" />,
      title: "ATS Optimization",
      description: "Optimize for 95% of Applicant Tracking Systems used by Fortune 500 companies and top employers.",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: "Market Intelligence",
      description: "Real-time insights about industry trends, salary benchmarks, and what top employers seek in candidates.",
      gradient: "from-rose-500 to-pink-500"
    },
    {
      icon: <Award className="h-8 w-8" />,
      title: "Expert Recommendations",
      description: "Personalized suggestions from career experts and hiring managers to maximize your interview potential.",
      gradient: "from-indigo-500 to-purple-600"
    }
  ]

  const stats = [
    { number: "50K+", label: "Resumes Analyzed", icon: <FileText className="h-6 w-6" /> },
    { number: "98%", label: "Success Rate", icon: <TrendingUp className="h-6 w-6" /> },
    { number: "150+", label: "Industries Covered", icon: <Globe className="h-6 w-6" /> },
    { number: "24/7", label: "AI Support", icon: <Sparkles className="h-6 w-6" /> }
  ]

  const benefits = [
    "Identify critical keyword gaps and ATS compatibility issues",
    "Get AI-powered suggestions for optimal formatting and structure",
    "Receive personalized recommendations based on your industry",
    "Compare your resume against successful candidates in your field",
    "Access detailed scoring with specific improvement areas"
  ]

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Software Engineer at Google",
      content: "This tool helped me land my dream job at Google. The ATS optimization suggestions were game-changing!",
      avatar: "SC"
    },
    {
      name: "Michael Rodriguez",
      role: "Marketing Director at Meta",
      content: "Increased my interview rate by 300%. The AI insights were incredibly accurate and actionable.",
      avatar: "MR"
    },
    {
      name: "Emily Johnson",
      role: "Data Scientist at Netflix",
      content: "The detailed analysis helped me understand exactly what recruiters were looking for. Highly recommended!",
      avatar: "EJ"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden section-padding">
        <div className="container-custom">
          <div className="text-center max-w-5xl mx-auto">
            <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-full mb-8 animate-fade-in">
              <Sparkles className="h-4 w-4 text-blue-600 mr-2" />
              <span className="text-sm font-semibold text-blue-700">AI-Powered Resume Analysis</span>
            </div>

            <h1 className="heading-xl text-gray-900 mb-8 animate-slide-up">
              Transform Your Career with
              <span className="text-gradient block mt-2">
                Intelligent Resume Analysis
              </span>
            </h1>

            <p className="text-xl text-gray-600 mb-12 leading-relaxed max-w-3xl mx-auto animate-slide-up animation-delay-200">
              Leverage cutting-edge AI technology to optimize your resume for ATS systems,
              increase interview callbacks by 300%, and accelerate your career growth with
              personalized insights from industry experts.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center animate-slide-up animation-delay-300">
              <Link
                to="/analyze"
                className="group btn-primary btn-xl shadow-2xl hover:shadow-blue-500/25"
              >
                <Rocket className="h-5 w-5 mr-2 group-hover:translate-x-1 transition-transform" />
                <span>Start Free Analysis</span>
                <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>

              <button className="group flex items-center text-gray-700 hover:text-blue-600 font-semibold text-lg transition-all">
                <div className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center mr-3 group-hover:shadow-xl transition-all">
                  <Play className="h-5 w-5 text-blue-600 ml-0.5" />
                </div>
                <span>Watch Demo</span>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Background Elements */}
        <div className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-blue-200/40 to-indigo-200/40 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-gradient-to-br from-purple-200/40 to-pink-200/40 rounded-full mix-blend-multiply filter blur-3xl animate-float animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-cyan-100/20 to-blue-100/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse-slow"></div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white/80 backdrop-blur-sm border-y border-gray-100">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group animate-scale-in" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mb-4 text-white group-hover:scale-110 transition-transform">
                  {stat.icon}
                </div>
                <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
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
      <section id="features" className="section-padding bg-gradient-to-b from-gray-50/50 to-white">
        <div className="container-custom">
          <div className="text-center mb-20">
            <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-full mb-6">
              <Award className="h-4 w-4 text-indigo-600 mr-2" />
              <span className="text-sm font-semibold text-indigo-700">Powerful Features</span>
            </div>

            <h2 className="heading-lg text-gray-900 mb-6">
              Everything You Need for Career Success
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our comprehensive AI platform provides advanced tools and insights to create
              resumes that stand out to both ATS systems and human recruiters.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card-hover p-8 group animate-slide-up"
                style={{animationDelay: `${index * 0.1}s`}}
              >
                <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl mb-6 text-white group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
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
      <section className="section-padding bg-white">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-slide-up">
              <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-full mb-6">
                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                <span className="text-sm font-semibold text-green-700">Why Choose Us</span>
              </div>

              <h2 className="heading-lg text-gray-900 mb-6">
                The Smart Way to Optimize Your Resume
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Join thousands of professionals who have transformed their careers with our
                AI-powered resume analysis and optimization platform.
              </p>
              <ul className="space-y-6">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start space-x-4 animate-slide-in-right" style={{animationDelay: `${index * 0.1}s`}}>
                    <div className="flex-shrink-0 w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-gray-700 text-lg leading-relaxed">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative animate-slide-up animation-delay-300">
              <div className="card-gradient p-8 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700"></div>
                <div className="relative z-10">
                  <div className="flex items-center space-x-3 mb-8">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <BarChart3 className="h-6 w-6" />
                    </div>
                    <h3 className="text-2xl font-bold">Live Analysis Preview</h3>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">ATS Compatibility</span>
                        <span className="font-bold text-lg">94%</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-3">
                        <div className="bg-gradient-to-r from-green-400 to-emerald-400 h-3 rounded-full shadow-lg" style={{width: '94%'}}></div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Keyword Optimization</span>
                        <span className="font-bold text-lg">87%</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-3">
                        <div className="bg-gradient-to-r from-blue-400 to-cyan-400 h-3 rounded-full shadow-lg" style={{width: '87%'}}></div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Format & Structure</span>
                        <span className="font-bold text-lg">98%</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-3">
                        <div className="bg-gradient-to-r from-purple-400 to-pink-400 h-3 rounded-full shadow-lg" style={{width: '98%'}}></div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                    <p className="text-sm font-medium opacity-90">
                      💡 <strong>AI Insight:</strong> Your resume shows strong technical skills. Consider adding more quantified achievements to increase impact by 23%.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="section-padding bg-gradient-to-b from-gray-50 to-white">
        <div className="container-custom">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-full mb-6">
              <Star className="h-4 w-4 text-yellow-600 mr-2" />
              <span className="text-sm font-semibold text-yellow-700">Success Stories</span>
            </div>

            <h2 className="heading-lg text-gray-900 mb-6">
              Trusted by Top Professionals
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              See how our AI-powered platform has helped thousands of professionals
              land their dream jobs at leading companies.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="card-hover p-8 animate-scale-in" style={{animationDelay: `${index * 0.2}s`}}>
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed mb-4">"{testimonial.content}"</p>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container-custom relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <h2 className="heading-lg text-white mb-6">
              Ready to Transform Your Career?
            </h2>
            <p className="text-xl text-blue-100 mb-12 max-w-2xl mx-auto leading-relaxed">
              Join over 50,000 professionals who have accelerated their career growth
              with our AI-powered resume analysis. Start your journey today.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link
                to="/analyze"
                className="btn-xl bg-white text-blue-600 hover:bg-gray-50 shadow-2xl hover:shadow-white/25 font-bold"
              >
                <BarChart3 className="h-5 w-5 mr-2" />
                <span>Get Started Free</span>
              </Link>

              <Link
                to="/signup"
                className="btn-xl bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-600 font-bold"
              >
                <Users className="h-5 w-5 mr-2" />
                <span>Create Account</span>
              </Link>
            </div>

            <p className="text-blue-200 text-sm mt-6">
              No credit card required • Free analysis • Instant results
            </p>
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute top-10 right-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
      </section>

      {/* Enhanced Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container-custom">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <span className="text-2xl font-bold">Resume Analyzer</span>
              </div>
              <p className="text-gray-400 leading-relaxed mb-6">
                AI-powered resume analysis platform trusted by professionals worldwide
                to optimize their career success.
              </p>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors cursor-pointer">
                  <Users className="h-5 w-5" />
                </div>
                <div className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors cursor-pointer">
                  <Star className="h-5 w-5" />
                </div>
                <div className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors cursor-pointer">
                  <Globe className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-6">Features</h3>
              <ul className="space-y-3 text-gray-400">
                <li className="hover:text-white transition-colors cursor-pointer">AI Resume Analysis</li>
                <li className="hover:text-white transition-colors cursor-pointer">ATS Optimization</li>
                <li className="hover:text-white transition-colors cursor-pointer">Career Insights</li>
                <li className="hover:text-white transition-colors cursor-pointer">Industry Benchmarks</li>
                <li className="hover:text-white transition-colors cursor-pointer">Expert Recommendations</li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-6">Resources</h3>
              <ul className="space-y-3 text-gray-400">
                <li className="hover:text-white transition-colors cursor-pointer">Career Guide</li>
                <li className="hover:text-white transition-colors cursor-pointer">Resume Templates</li>
                <li className="hover:text-white transition-colors cursor-pointer">Interview Tips</li>
                <li className="hover:text-white transition-colors cursor-pointer">Salary Insights</li>
                <li className="hover:text-white transition-colors cursor-pointer">Blog</li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-6">Support</h3>
              <ul className="space-y-3 text-gray-400">
                <li className="hover:text-white transition-colors cursor-pointer">Help Center</li>
                <li className="hover:text-white transition-colors cursor-pointer">Contact Us</li>
                <li className="hover:text-white transition-colors cursor-pointer">Privacy Policy</li>
                <li className="hover:text-white transition-colors cursor-pointer">Terms of Service</li>
                <li className="hover:text-white transition-colors cursor-pointer">API Documentation</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 mb-4 md:mb-0">
              &copy; 2024 Resume Analyzer. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 text-gray-400">
              <span className="hover:text-white transition-colors cursor-pointer">Privacy</span>
              <span className="hover:text-white transition-colors cursor-pointer">Terms</span>
              <span className="hover:text-white transition-colors cursor-pointer">Cookies</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
