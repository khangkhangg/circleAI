-- What the owner says about the number, apart from the computed state: on_track, at_risk or off_track.
ALTER TABLE check_ins ADD COLUMN confidence TEXT;
