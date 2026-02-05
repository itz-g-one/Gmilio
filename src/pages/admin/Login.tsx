import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { handleError, ERROR_MESSAGES } from '@/lib/errors';
import { validatePasswordStrength, validateEmail, PASSWORD_REQUIREMENTS_MESSAGE } from '@/lib/validation';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Real-time password validation for signup
  const passwordValidation = useMemo(() => {
    if (!isSignUp || !password) return null;
    return validatePasswordStrength(password);
  }, [password, isSignUp]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email format
    const emailResult = validateEmail(email);
    if (!emailResult.valid) {
      toast({
        title: 'Invalid Email',
        description: emailResult.error,
        variant: 'destructive',
      });
      return;
    }

    // Validate password strength on signup
    if (isSignUp) {
      const pwResult = validatePasswordStrength(password);
      if (!pwResult.valid) {
        toast({
          title: 'Weak Password',
          description: pwResult.errors[0],
          variant: 'destructive',
        });
        return;
      }
    }

    setIsLoading(true);

    try {
      const { error } = isSignUp
        ? await signUp(emailResult.sanitized, password)
        : await signIn(emailResult.sanitized, password);

      if (error) {
        // Use secure error handling - never expose raw error.message
        const safeMessage = handleError('AdminLogin', error);
        toast({
          title: 'Error',
          description: safeMessage,
          variant: 'destructive',
        });
      } else {
        if (isSignUp) {
          toast({
            title: 'Account created',
            description: 'Your account has been created. Please ask an admin to grant you access.',
          });
        } else {
          navigate('/admin');
        }
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: ERROR_MESSAGES.UNKNOWN,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Admin Dashboard</CardTitle>
          <CardDescription>
            {isSignUp ? 'Create an account' : 'Sign in to access the admin dashboard'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={8}
              />
              {/* Password strength indicator for signup */}
              {isSignUp && password && passwordValidation && (
                <div className="space-y-1">
                  <div className="flex gap-1">
                    {['weak', 'medium', 'strong'].map((level, i) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded ${i === 0 && passwordValidation.strength !== 'weak' ? 'bg-yellow-500' :
                            i === 1 && passwordValidation.strength === 'strong' ? 'bg-green-500' :
                              i === 0 ? (passwordValidation.strength === 'weak' ? 'bg-red-500' : 'bg-yellow-500') :
                                i === 1 && passwordValidation.strength === 'medium' ? 'bg-yellow-500' :
                                  i === 2 && passwordValidation.strength === 'strong' ? 'bg-green-500' :
                                    'bg-muted'
                          }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {passwordValidation.valid ? 'Strong password ✓' : PASSWORD_REQUIREMENTS_MESSAGE}
                  </p>
                </div>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Loading...' : isSignUp ? 'Create Account' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <Button
              variant="link"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-sm"
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;

