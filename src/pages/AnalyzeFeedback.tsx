import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Brain, TrendingUp, AlertCircle } from 'lucide-react';

const AnalyzeFeedback = () => {
  const [feedbackText, setFeedbackText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!feedbackText.trim()) {
      toast({
        title: "Error",
        description: "Please enter some feedback to analyze.",
        variant: "destructive",
      });
      return;
    }

    setAnalyzing(true);
    try {
      // Call Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('analyze-feedback', {
        body: { content: feedbackText }
      });

      if (error) throw error;

      const analysisResult = data.analysis;
      setAnalysis(analysisResult);

      toast({
        title: "Analysis Complete!",
        description: "Your feedback has been analyzed. Click Save to store it.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to analyze feedback",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!analysis || !feedbackText.trim()) {
      toast({
        title: "Error",
        description: "No analysis to save.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      // Get user's organization_id from profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('organization_id')
        .eq('user_id', user?.id)
        .maybeSingle();

      // Save to database
      const { data: feedbackData, error: feedbackError } = await supabase
        .from('feedback')
        .insert({
          user_id: user?.id,
          organization_id: profileData?.organization_id || null,
          original_content: feedbackText,
        })
        .select()
        .single();

      if (feedbackError) throw feedbackError;

      await supabase.from('feedback_analyses').insert({
        feedback_id: feedbackData.id,
        summary: analysis.summary,
        sentiment_score: analysis.sentiment_score,
        sentiment_label: analysis.sentiment_label,
        issue_tags: analysis.issue_tags,
        improvement_suggestions: analysis.improvement_suggestions,
        analysis_data: analysis,
      });

      toast({
        title: "Analysis Saved!",
        description: "Your analysis has been saved to your account.",
      });

      // Reset form
      setFeedbackText('');
      setAnalysis(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save analysis",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analyze Feedback</h1>
        <p className="text-muted-foreground">Paste customer feedback to get AI-powered insights</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Input Feedback
            </CardTitle>
            <CardDescription>
              Paste customer reviews, support chat logs, or any feedback text
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your customer feedback here..."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              className="min-h-[200px]"
            />
            <Button 
              onClick={handleAnalyze} 
              disabled={analyzing || !feedbackText.trim()}
              className="w-full"
              variant="hero"
            >
              {analyzing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Analyze Feedback
            </Button>
          </CardContent>
        </Card>

        {analysis && (
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Analysis Results
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Summary</h4>
                <p className="text-sm text-muted-foreground">{analysis.summary}</p>
              </div>

              <div>
                <h4 className="font-medium mb-2">Sentiment</h4>
                <Badge variant={analysis.sentiment_label === 'positive' ? 'default' : 
                              analysis.sentiment_label === 'negative' ? 'destructive' : 'secondary'}>
                  {analysis.sentiment_label} ({analysis.sentiment_score?.toFixed(2)})
                </Badge>
              </div>

              <div>
                <h4 className="font-medium mb-2">Issue Tags</h4>
                <div className="flex flex-wrap gap-1">
                  {analysis.issue_tags?.map((tag: string, index: number) => (
                    <Badge key={index} variant="outline">{tag}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Improvement Suggestions</h4>
                <ul className="text-sm space-y-1">
                  {analysis.improvement_suggestions?.map((suggestion: string, index: number) => (
                    <li key={index} className="flex items-start gap-2">
                      <AlertCircle className="h-3 w-3 mt-1 text-primary" />
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="pt-4 border-t">
                <Button 
                  onClick={handleSave} 
                  disabled={saving}
                  className="w-full"
                  variant="default"
                >
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Analysis
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AnalyzeFeedback;