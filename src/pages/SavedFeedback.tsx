import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/components/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { BarChart3, Trash2, Calendar, AlertCircle, Plus } from 'lucide-react';
import { format } from 'date-fns';

interface SavedAnalysis {
  id: string;
  summary: string;
  sentiment_score: number;
  sentiment_label: string;
  issue_tags: string[];
  improvement_suggestions: string[];
  created_at: string;
  feedback: {
    original_content: string;
  };
}

const SavedFeedback = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState<SavedAnalysis[]>([]);
  const [loadingAnalyses, setLoadingAnalyses] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    } else if (user) {
      loadSavedAnalyses();
    }
  }, [user, loading, navigate]);

  const loadSavedAnalyses = async () => {
    try {
      setLoadingAnalyses(true);
      
      const { data, error } = await supabase
        .from('feedback_analyses')
        .select(`
          id,
          summary,
          sentiment_score,
          sentiment_label,
          issue_tags,
          improvement_suggestions,
          created_at,
          feedback!inner(original_content, user_id)
        `)
        .eq('feedback.user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setAnalyses(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load saved analyses",
        variant: "destructive",
      });
    } finally {
      setLoadingAnalyses(false);
    }
  };

  const handleDelete = async (analysisId: string) => {
    try {
      const { error } = await supabase
        .from('feedback_analyses')
        .delete()
        .eq('id', analysisId);

      if (error) throw error;

      setAnalyses(prev => prev.filter(analysis => analysis.id !== analysisId));
      
      toast({
        title: "Success",
        description: "Analysis deleted successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to delete analysis",
        variant: "destructive",
      });
    }
  };

  const getSentimentBadgeVariant = (label: string) => {
    switch (label) {
      case 'positive': return 'default';
      case 'negative': return 'destructive';
      default: return 'secondary';
    }
  };

  if (loading || loadingAnalyses) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading saved analyses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Saved Analyses</h1>
          <p className="text-muted-foreground">View your previous feedback analyses</p>
        </div>
        <Button onClick={() => navigate('/analyze')} className="shadow-primary">
          <Plus className="mr-2 h-4 w-4" />
          Analyze New Feedback
        </Button>
      </div>

      {analyses.length === 0 ? (
        <div className="text-center py-12">
          <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No analyses yet</h3>
          <p className="text-muted-foreground mb-4">Start by analyzing some customer feedback to see your insights here.</p>
          <Button onClick={() => navigate('/analyze')} variant="hero">
            Analyze Your First Feedback
          </Button>
        </div>
      ) : (
        <div className="grid gap-6">
          {analyses.map((analysis) => (
            <Card key={analysis.id} className="shadow-card">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">
                      Analysis from {format(new Date(analysis.created_at), 'MMM dd, yyyy')}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2 mb-3">
                      <Calendar className="h-4 w-4" />
                      {format(new Date(analysis.created_at), 'h:mm a')}
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(analysis.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Original Feedback</h4>
                  <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md line-clamp-3">
                    {analysis.feedback.original_content}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Summary</h4>
                  <p className="text-sm text-muted-foreground">{analysis.summary}</p>
                </div>

                <div className="flex items-center gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Sentiment</h4>
                    <Badge variant={getSentimentBadgeVariant(analysis.sentiment_label)}>
                      {analysis.sentiment_label} ({analysis.sentiment_score?.toFixed(2) || '0.00'})
                    </Badge>
                  </div>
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
                        <AlertCircle className="h-3 w-3 mt-1 text-primary flex-shrink-0" />
                        <span className="text-muted-foreground">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedFeedback;