-- Farm Feed Row Level Security (RLS) Policies
-- Run this AFTER the main schema in your Supabase SQL Editor

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE transport_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE transport_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE backload_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Products policies (public read, admin write)
CREATE POLICY "Anyone can view products" ON products FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create products" ON products FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Listings policies
CREATE POLICY "Anyone can view active listings" ON listings FOR SELECT USING (is_active = true);
CREATE POLICY "Users can view own listings" ON listings FOR SELECT USING (auth.uid() = seller_id);
CREATE POLICY "Users can create listings" ON listings FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Users can update own listings" ON listings FOR UPDATE USING (auth.uid() = seller_id);

-- Offers policies
CREATE POLICY "Users can view own offers" ON offers FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "Users can create offers" ON offers FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Users can update own offers" ON offers FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Deals policies
CREATE POLICY "Users can view own deals" ON deals FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id OR auth.uid() = transporter_id);
CREATE POLICY "Users can create deals" ON deals FOR INSERT WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Transport requests policies
CREATE POLICY "Users can view own transport requests" ON transport_requests FOR SELECT USING (auth.uid() = requester_id);
CREATE POLICY "Users can create transport requests" ON transport_requests FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "Users can update own transport requests" ON transport_requests FOR UPDATE USING (auth.uid() = requester_id);

-- Transport quotes policies
CREATE POLICY "Users can view transport quotes for their requests" ON transport_quotes FOR SELECT USING (
  EXISTS (SELECT 1 FROM transport_requests WHERE id = transport_quotes.transport_request_id AND requester_id = auth.uid())
  OR auth.uid() = transporter_id
);
CREATE POLICY "Users can create transport quotes" ON transport_quotes FOR INSERT WITH CHECK (auth.uid() = transporter_id);
CREATE POLICY "Users can update own transport quotes" ON transport_quotes FOR UPDATE USING (auth.uid() = transporter_id);

-- Backload listings policies
CREATE POLICY "Anyone can view active backload listings" ON backload_listings FOR SELECT USING (status = 'active');
CREATE POLICY "Users can view own backload listings" ON backload_listings FOR SELECT USING (auth.uid() = transporter_id);
CREATE POLICY "Users can create backload listings" ON backload_listings FOR INSERT WITH CHECK (auth.uid() = transporter_id);
CREATE POLICY "Users can update own backload listings" ON backload_listings FOR UPDATE USING (auth.uid() = transporter_id);

-- Messages policies
CREATE POLICY "Users can view messages they sent or received" ON messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can create messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update own messages" ON messages FOR UPDATE USING (auth.uid() = sender_id);

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

-- Subscriptions policies
CREATE POLICY "Users can view own subscriptions" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create subscriptions" ON subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own subscriptions" ON subscriptions FOR UPDATE USING (auth.uid() = user_id);
