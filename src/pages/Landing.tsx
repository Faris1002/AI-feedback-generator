import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Brain, Shield, TrendingUp, Users, Zap } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            FeedbackFixer
          </div>
          <div className="space-x-4">
            <Link to="/auth">
              <Button variant="ghost" className="text-white">
                Sign In
              </Button>
            </Link>
            <Link to="/auth">
              <Button variant="hero">
                Get Started
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
          Turn Customer Feedback into
          <span className="bg-gradient-primary bg-clip-text text-transparent block">
            Actionable Insights
          </span>
        </h1>
        <p className="text-xl text-white/80 mb-8 max-w-3xl mx-auto">
          Leverage the power of AI to analyze customer feedback, identify patterns, 
          and get specific recommendations to improve your business.
        </p>
        <div className="space-x-4">
          <Link to="/auth">
            <Button size="xl" variant="hero" className="shadow-glow">
              Start Analyzing Now
            </Button>
          </Link>
          <Button size="xl" variant="outline" className="border-white text-white hover:bg-white/10">
            Watch Demo
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Everything You Need to Understand Your Customers
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Our AI-powered platform provides comprehensive feedback analysis 
            to help you make data-driven decisions.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-card">
            <CardHeader>
              <Brain className="h-10 w-10 text-white mb-2" />
              <CardTitle className="text-white">AI-Powered Analysis</CardTitle>
              <CardDescription className="text-white/80">
                Advanced sentiment analysis and pattern recognition using Google Gemini AI
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-card">
            <CardHeader>
              <BarChart3 className="h-10 w-10 text-white mb-2" />
              <CardTitle className="text-white">Visual Insights</CardTitle>
              <CardDescription className="text-white/80">
                Beautiful charts and graphs to visualize trends and patterns in your feedback
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-card">
            <CardHeader>
              <TrendingUp className="h-10 w-10 text-white mb-2" />
              <CardTitle className="text-white">Actionable Suggestions</CardTitle>
              <CardDescription className="text-white/80">
                Get specific, tailored recommendations to improve your business
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-card">
            <CardHeader>
              <Zap className="h-10 w-10 text-white mb-2" />
              <CardTitle className="text-white">Real-time Processing</CardTitle>
              <CardDescription className="text-white/80">
                Instant analysis of customer feedback as soon as you paste it
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-card">
            <CardHeader>
              <Shield className="h-10 w-10 text-white mb-2" />
              <CardTitle className="text-white">Secure & Private</CardTitle>
              <CardDescription className="text-white/80">
                Your feedback data is encrypted and protected with enterprise-grade security
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-card">
            <CardHeader>
              <Users className="h-10 w-10 text-white mb-2" />
              <CardTitle className="text-white">Team Collaboration</CardTitle>
              <CardDescription className="text-white/80">
                Share insights with your team and track improvements over time
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-12 border border-white/20">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Transform Your Customer Feedback?
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            Join hundreds of businesses already using FeedbackFixer to improve 
            their customer experience and drive growth.
          </p>
          <Link to="/auth">
            <Button size="xl" variant="hero" className="shadow-glow">
              Start Your Free Trial
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center">
        <p className="text-white/60">
          © 2024 FeedbackFixer. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Landing;