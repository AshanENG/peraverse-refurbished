CREATE TABLE Events (
    event_ID SERIAL PRIMARY KEY,
    event_name VARCHAR(200) NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    location VARCHAR(200),
    description TEXT,
    card_image_location TEXT,
    event_categories TEXT[],   -- now supports multiple categories
    CONSTRAINT chk_event_time CHECK (start_time < end_time)
);

CREATE TABLE Categories (
    category_id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE interested_category (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    category_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES Categories(category_id) ON DELETE CASCADE,
    UNIQUE(user_id, category_id)  -- Prevent duplicate user-category pairs
);

CREATE TABLE ratings (
    rating_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id VARCHAR(255) NOT NULL,
    visitor_id UUID NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(event_id, visitor_id) -- Prevents duplicate ratings per visitor
);

ALTER TABLE Events ADD COLUMN interested_count INTEGER DEFAULT 0;

-- Create interested_events table
CREATE TABLE interested_events (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    event_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES Events(event_id) ON DELETE CASCADE,
    UNIQUE(user_id, event_id)  -- Prevent duplicate interests
);


--indert the code for heatmap

CREATE TABLE buildings (
    building_id VARCHAR(10) PRIMARY KEY,
    building_name VARCHAR(100) NOT NULL,
    building_capacity INT NOT NULL CHECK (building_capacity > 0)
);

INSERT INTO buildings (building_id, building_name, building_capacity) VALUES
('B1',  'Engineering Carpentry Shop', 85),
('B2',  'Engineering Workshop', 85),
('B3',  '', 1),
('B4',  'Generator Room', 1),
('B5',  '', 1),
('B6',  'Structure Lab', 60),
('B7',  'Administrative Building', 80),
('B8',  'Canteen', 20),
('B9',  'Lecture Room 10/11', 130),
('B10', 'Engineering Library', 80),
('B11', 'Department of Chemical and process Engineering', 80),
('B12', 'Lecture Room 2/3', 130),
('B13', 'Drawing Office 2', 200),
('B14', 'Faculty Canteen', 80),
('B15', 'Department of Manufacturing and Industrial Engineering', 80),
('B16', 'Professor E.O.E. Perera Theater', 80),
('B17', 'Electronic Lab', 130),
('B18', 'Washrooms', 30),
('B19', 'Electrical and Electronic Workshop', 60),
('B20', 'Department of Computer Engineering', 130),
('B21', '', 30),
('B22', 'Environmental Lab', 70),
('B23', 'Applied Mechanics Lab', 100),
('B24', 'New Mechanics Lab', 100),
('B25', '', 30),
('B26', '', 30),
('B27', '', 30),
('B28', 'Materials Lab', 140),
('B29', 'Thermodynamics Lab', 140),
('B30', 'Fluids Lab', 140),
('B31', 'Surveying and Soil Lab', 140),
('B32', 'Department of Engineering Mathematics', 100),
('B33', 'Drawing Office 1', 200),
('B34', 'Department of Electrical and Electronic Engineering ', 150);



-- Create current_status table
CREATE TABLE current_status (
       -- Unique row identifier
    building_id VARCHAR(10) NOT NULL PRIMARY KEY,
    current_crowd INT NOT NULL CHECK (current_crowd >= 0),
    color VARCHAR(20),
    status_timestamp VARCHAR(50) DEFAULT CURRENT_TIMESTAMP,

    -- Foreign key constraint
    CONSTRAINT fk_building
        FOREIGN KEY (building_id)
        REFERENCES buildings(building_id)
        ON DELETE CASCADE
);

-- organize dashboard tables

CREATE TABLE Organizer (
    organizer_ID SERIAL PRIMARY KEY,
    organizer_name VARCHAR(255) NOT NULL,
    fname VARCHAR(100) NOT NULL,
    lname VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    contact_no VARCHAR(50),
    password_hash VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE exhibits (
    exhibit_name VARCHAR(255) PRIMARY KEY,
    building_id VARCHAR(10) NOT NULL,
    exhibit_tags JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Foreign key constraint to buildings table
    CONSTRAINT fk_exhibits_building
        FOREIGN KEY (building_id)
        REFERENCES buildings(building_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-------------------------------------------------------------------------------------------------------------------------
-- Entry/Exit logging for visitor tracking
CREATE TABLE entry_exit_log (
    log_id SERIAL PRIMARY KEY,
    visitor_id VARCHAR(255) NOT NULL,
    building_id VARCHAR(10) NOT NULL,
    entry_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    exit_time TIMESTAMP NULL,
    qr_code VARCHAR(255),
    session_duration INTERVAL GENERATED ALWAYS AS (exit_time - entry_time) STORED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (building_id) REFERENCES buildings(building_id) ON DELETE CASCADE
);

-- Visitor registration/tracking
CREATE TABLE visitors (
    visitor_id VARCHAR(255) PRIMARY KEY,
    visitor_name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    registration_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    visitor_type VARCHAR(50) DEFAULT 'general' -- 'student', 'faculty', 'general', etc.
);

-- Daily visitor counts per building
CREATE TABLE daily_visitor_counts (
    count_id SERIAL PRIMARY KEY,
    building_id VARCHAR(10) NOT NULL,
    visit_date DATE NOT NULL,
    total_visitors INTEGER DEFAULT 0,
    unique_visitors INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (building_id) REFERENCES buildings(building_id) ON DELETE CASCADE,
    UNIQUE(building_id, visit_date)
);
UPDATE buildings SET building_name = COALESCE(NULLIF(trim(building_name), ''), 'Building ' || building_id);
INSERT INTO categories(category_name) VALUES ('Technology'), ('Design'), ('Engineering');
INSERT INTO exhibits(exhibit_name, building_id, exhibit_tags) VALUES
 ('Campus Robotics', 'B20', '["robotics","software"]'),
 ('Design Studio', 'B13', '["design"]'),
 ('Bridge Challenge', 'B6', '["structures"]'),
 ('Sensor Workshop', 'B17', '["electronics"]');

INSERT INTO events(event_name, start_time, end_time, location, description, event_categories)
SELECT exhibit_name, CURRENT_DATE + starts, CURRENT_DATE + starts + interval '1 hour',
       building_name, details, ARRAY[category]
FROM exhibits JOIN buildings USING(building_id)
JOIN (VALUES
 ('B20', time '10:00', 'Program a small robot to follow a campus route.', 'Technology'),
 ('B13', time '11:30', 'Explore scale models and sketch a campus pavilion.', 'Design'),
 ('B6', time '13:00', 'Build and load-test a model bridge.', 'Engineering'),
 ('B17', time '14:30', 'Wire a sensor and explore its readings.', 'Technology')
) schedule(building_id, starts, details, category) USING(building_id)
ORDER BY starts;

ALTER TABLE organizer ADD COLUMN is_admin boolean NOT NULL DEFAULT false,
  ADD COLUMN session_id uuid NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE events ADD COLUMN building_id varchar(10) REFERENCES buildings;
UPDATE events e SET building_id=b.building_id FROM buildings b WHERE b.building_name=e.location;
ALTER TABLE events ALTER COLUMN building_id SET NOT NULL;
CREATE FUNCTION clear_demo_participation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 DELETE FROM demo_participation WHERE event_id=OLD.event_id;
 RETURN NEW;
END $$;
CREATE TRIGGER reset_participation AFTER UPDATE OF building_id,start_time,end_time ON events
 FOR EACH ROW EXECUTE FUNCTION clear_demo_participation();
ALTER TABLE visitors ADD COLUMN password_hash text, ADD COLUMN preferences text[] DEFAULT '{}', ADD UNIQUE(email);
ALTER TABLE ratings ALTER COLUMN event_id TYPE integer USING event_id::integer;
ALTER TABLE ratings ADD FOREIGN KEY(event_id) REFERENCES events ON DELETE CASCADE;
CREATE TABLE bulletin (
 id serial PRIMARY KEY, kind text NOT NULL CHECK(kind IN ('memories','notifications')),
 title varchar(100) NOT NULL, message varchar(500) NOT NULL
);
INSERT INTO bulletin(kind,title,message) VALUES
 ('notifications','Robotics session','Explore the robotics exhibit in Computer Engineering today.'),
 ('memories','At the design table','Visitors built a miniature campus pavilion in Drawing Office 2.');
-- Counts follow insert/delete, including from the simulator.
CREATE FUNCTION update_interest() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
  UPDATE events SET interested_count=interested_count+1 WHERE event_id=NEW.event_id;
 ELSE
  UPDATE events SET interested_count=interested_count-1 WHERE event_id=OLD.event_id;
 END IF;
 RETURN NULL;
END $$;
CREATE TRIGGER interest_totals AFTER INSERT OR DELETE ON interested_events
 FOR EACH ROW EXECUTE FUNCTION update_interest();
-- Separate simulated attendance from a visitor marking interest.
CREATE TABLE demo_participation (
 event_id integer REFERENCES events ON DELETE CASCADE,
 log_id integer REFERENCES entry_exit_log ON DELETE CASCADE,
 PRIMARY KEY(event_id,log_id)
);

ALTER TABLE bulletin ADD COLUMN status text DEFAULT 'approved' NOT NULL
 CHECK(status IN ('pending','approved','rejected')),
 ADD COLUMN category text DEFAULT 'General' NOT NULL;
CREATE TABLE memory_votes (
 bulletin_id integer REFERENCES bulletin ON DELETE CASCADE,
 visitor_id varchar(255) REFERENCES visitors ON DELETE CASCADE,
 vote smallint NOT NULL CHECK(vote IN (-1,1)),
 PRIMARY KEY(bulletin_id,visitor_id)
);
