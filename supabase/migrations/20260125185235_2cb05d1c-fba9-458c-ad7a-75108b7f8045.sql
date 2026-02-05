-- Create beta_signups table
CREATE TABLE public.beta_signups (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.beta_signups ENABLE ROW LEVEL SECURITY;

-- Allow anyone to sign up (insert)
CREATE POLICY "Anyone can sign up for beta" ON public.beta_signups
    FOR INSERT WITH CHECK (true);

-- Block all public reads
CREATE POLICY "No public read access" ON public.beta_signups
    FOR SELECT USING (false);

-- Create email_usage table for tracking anonymous usage
CREATE TABLE public.email_usage (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    client_id TEXT NOT NULL UNIQUE,
    usage_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.email_usage ENABLE ROW LEVEL SECURITY;

-- Block all public access (managed by service role only)
CREATE POLICY "No public read access" ON public.email_usage
    FOR SELECT USING (false);
CREATE POLICY "No public update access" ON public.email_usage
    FOR UPDATE USING (false);
CREATE POLICY "No public write access" ON public.email_usage
    FOR INSERT WITH CHECK (false);

-- Create suggestions table
CREATE TABLE public.suggestions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT,
    suggestion TEXT NOT NULL,
    source TEXT DEFAULT 'general',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;

-- Allow anyone to submit suggestions
CREATE POLICY "Anyone can submit suggestions" ON public.suggestions
    FOR INSERT WITH CHECK (true);

-- Block all public reads
CREATE POLICY "No public read access" ON public.suggestions
    FOR SELECT USING (false);