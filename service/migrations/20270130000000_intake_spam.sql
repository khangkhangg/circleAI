-- why a public ticket is held in the Spam tab (honeypot, links); NULL is a normal ticket
ALTER TABLE intake_tickets ADD COLUMN held TEXT;
