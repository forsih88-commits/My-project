import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HealthCard } from '@/components/ui/health-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Users, MessageCircle, Heart, Award, Trophy, Star, Shield } from 'lucide-react';
import { getUserProgress } from '@/lib/storage';

export default function CommunityPage() {
  const { t } = useTranslation();
  const [newPost, setNewPost] = useState('');
  const [posts, setPosts] = useState([
    {
      id: 1,
      author: "ASHA Worker - Priya",
      message: "Medicine supply received today. All families in Block A can collect fever medicine from the health center.",
      timestamp: Date.now() - 2 * 60 * 60 * 1000,
      type: "announcement"
    },
    {
      id: 2,
      author: "Ram Singh",
      message: "Need clean water supply in our area. Water pump has been broken for 3 days.",
      timestamp: Date.now() - 5 * 60 * 60 * 1000,
      type: "request"
    },
    {
      id: 3,
      author: "Village Committee",
      message: "Awareness campaign on hygiene will be conducted tomorrow at 10 AM in the community center.",
      timestamp: Date.now() - 24 * 60 * 60 * 1000,
      type: "announcement"
    }
  ]);

  const userProgress = getUserProgress();

  const badges = [
    { id: 'hygiene-hero', name: 'Hygiene Hero', icon: Heart, description: 'Submitted 5+ health reports', required: 5 },
    { id: 'water-guardian', name: 'Water Guardian', icon: Shield, description: 'Submitted 3+ water quality tests', required: 3 },
    { id: 'community-champion', name: 'Community Champion', icon: Users, description: 'Active community member', required: 10 }
  ];

  const handleSubmitPost = () => {
    if (!newPost.trim()) return;

    const post = {
      id: posts.length + 1,
      author: "You",
      message: newPost,
      timestamp: Date.now(),
      type: "community"
    };

    setPosts([post, ...posts]);
    setNewPost('');
  };

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case 'announcement': return '📢';
      case 'request': return '🆘';
      case 'community': return '💬';
      default: return '📝';
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {t('community')}
          </h1>
          <p className="text-muted-foreground">
            Community updates and achievements
          </p>
        </div>

        {/* User Progress & Badges */}
        <HealthCard className="mb-8">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-warning" />
            Your Achievements
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <div className="text-2xl font-bold text-primary mb-1">
                {userProgress.reportsSubmitted}
              </div>
              <div className="text-sm text-muted-foreground">
                Reports Submitted
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <div className="text-2xl font-bold text-accent mb-1">
                {userProgress.waterChecks}
              </div>
              <div className="text-sm text-muted-foreground">
                Water Tests
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <div className="text-2xl font-bold text-warning mb-1">
                {userProgress.points}
              </div>
              <div className="text-sm text-muted-foreground">
                Points Earned
              </div>
            </div>
          </div>

          {/* Badges */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm text-muted-foreground">Badges</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {badges.map((badge) => {
                const earned = userProgress.badges.includes(badge.id);
                const progress = badge.id === 'hygiene-hero' ? userProgress.reportsSubmitted :
                               badge.id === 'water-guardian' ? userProgress.waterChecks : 0;
                
                return (
                  <div key={badge.id} className={`p-3 rounded-lg border ${
                    earned ? 'bg-success/10 border-success/30' : 'bg-background/30 border-border/30'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${
                        earned ? 'bg-success/20' : 'bg-muted/20'
                      }`}>
                        {earned ? <Star className="h-4 w-4 text-success" /> : <badge.icon className="h-4 w-4 text-muted-foreground" />}
                      </div>
                      <div className="flex-1">
                        <div className={`font-medium text-sm ${earned ? 'text-success' : 'text-muted-foreground'}`}>
                          {badge.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {earned ? 'Earned!' : `${progress}/${badge.required}`}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </HealthCard>

        {/* Post Creation */}
        <HealthCard className="mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            Share Community Update
          </h3>
          <div className="space-y-4">
            <Textarea
              placeholder="Share news, requests, or updates with your community..."
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              className="bg-background/50"
              rows={3}
            />
            <Button 
              onClick={handleSubmitPost}
              variant="hero"
              size="sm"
              className="gap-2"
              disabled={!newPost.trim()}
            >
              <MessageCircle className="h-4 w-4" />
              Share Update
            </Button>
          </div>
        </HealthCard>

        {/* Community Wall */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold mb-4">Community Wall</h3>
          
          {posts.map((post) => (
            <HealthCard key={post.id}>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="text-2xl">{getPostTypeIcon(post.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-sm">{post.author}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        post.type === 'announcement' ? 'bg-primary/20 text-primary' :
                        post.type === 'request' ? 'bg-destructive/20 text-destructive' :
                        'bg-accent/20 text-accent'
                      }`}>
                        {post.type}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm mb-2">
                      {post.message}
                    </p>
                    <div className="text-xs text-muted-foreground">
                      {new Date(post.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </HealthCard>
          ))}
        </div>
      </div>
    </div>
  );
}