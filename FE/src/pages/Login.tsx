import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { loginUser, signupUser } from '@/services/apis';
import { Video, CheckCircle2 } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const result = await loginUser(email, password);
        if (result.success) {
          localStorage.setItem('authToken', result.token);
          toast.success('Login successful!');
          navigate('/sessions');
        } else {
          toast.error(result.error || 'Login failed');
        }
      } else {
        const result = await signupUser(email, password, firstName, lastName, phone);
        if (result.success) {
          localStorage.setItem('authToken', result.token);
          toast.success('Account created successfully!');
          navigate('/sessions');
        } else {
          toast.error(result.error || 'Signup failed');
        }
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background p-2">
      {/* Centered Header */}
      <div className="flex items-center justify-center py-4">
        <div className="flex items-center gap-2">
          <Video className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            VidVerse
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-6 items-center">
        {/* Left Side - Auth Forms */}
        <div className="relative overflow-hidden">
          {/* Login Form */}
          <div
            className={`transition-all duration-500 ease-in-out ${
              isLogin
                ? 'translate-x-0 opacity-100'
                : '-translate-x-full opacity-0 absolute inset-0'
            }`}
          >
            <Card className="border-border bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">Welcome Back</CardTitle>
                <CardDescription className="text-sm">
                  Enter your credentials to access your sessions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="login-email" className="text-sm">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="bg-muted border-border h-8"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="login-password" className="text-sm">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="bg-muted border-border h-8"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-primary hover:opacity-90 h-8 text-sm"
                    disabled={loading}
                  >
                    {loading ? 'Please wait...' : 'Sign In'}
                  </Button>

                  <div className="text-center text-xs pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsLogin(false);
                        setEmail('');
                        setPassword('');
                      }}
                      className="text-primary hover:underline"
                    >
                      Don't have an account? Sign up
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Signup Form */}
          <div
            className={`transition-all duration-500 ease-in-out ${
              !isLogin
                ? 'translate-x-0 opacity-100'
                : 'translate-x-full opacity-0 absolute inset-0'
            }`}
          >
            <Card className="border-border bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">Create Account</CardTitle>
                <CardDescription className="text-sm">
                  Sign up to start managing your video sessions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="signup-first-name" className="text-sm">First Name</Label>
                      <Input
                        id="signup-first-name"
                        type="text"
                        placeholder="Enter your first name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        className="bg-muted border-border h-8"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="signup-last-name" className="text-sm">Last Name</Label>
                      <Input
                        id="signup-last-name"
                        type="text"
                        placeholder="Enter your last name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        className="bg-muted border-border h-8"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="signup-email" className="text-sm">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="bg-muted border-border h-8"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="signup-password" className="text-sm">Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="bg-muted border-border h-8"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="signup-phone" className="text-sm">Phone</Label>
                    <Input
                      id="signup-phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="bg-muted border-border h-8"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-primary hover:opacity-90 h-8 text-sm"
                    disabled={loading}
                  >
                    {loading ? 'Please wait...' : 'Sign Up'}
                  </Button>

                  <div className="text-center text-xs pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsLogin(true);
                        setEmail('');
                        setPassword('');
                        setFirstName('');
                        setLastName('');
                        setPhone('');
                      }}
                      className="text-primary hover:underline"
                    >
                      Already have an account? Sign in
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right Side - Info Card */}
        <div className="hidden lg:block">
          <Card className="border-border bg-gradient-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg mb-1">
                Transform Your Video Content
              </CardTitle>
              <CardDescription className="text-sm">
                Powerful tools to manage, transcribe, and analyze your video sessions with AI assistance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold mb-0.5 text-sm">Automatic Transcription</h3>
                  <p className="text-xs text-muted-foreground">
                    Get accurate transcriptions with speaker identification and timestamps
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold mb-0.5 text-sm">Smart Notes & Annotations</h3>
                  <p className="text-xs text-muted-foreground">
                    Create time-synced notes and organize your insights efficiently
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold mb-0.5 text-sm">AI-Powered Assistant</h3>
                  <p className="text-xs text-muted-foreground">
                    Ask questions, get summaries, and extract key insights from your videos
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold mb-0.5 text-sm">Organized Categories</h3>
                  <p className="text-xs text-muted-foreground">
                    Keep your sessions organized with flexible multi-category tagging
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold mb-0.5 text-sm">Seamless Playback</h3>
                  <p className="text-xs text-muted-foreground">
                    Jump to specific moments with clickable timestamps and smooth video controls
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Login;
