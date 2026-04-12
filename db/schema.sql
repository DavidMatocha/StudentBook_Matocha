DROP DATABASE IF EXISTS studentbook;
CREATE DATABASE studentbook CHARACTER SET utf8mb4 COLLATE utf8mb4_czech_ci;
USE studentbook;

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  age TINYINT UNSIGNED NOT NULL,
  gender ENUM('male', 'female', 'other') NOT NULL,
  photo VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  content TEXT NOT NULL,
  image VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_posts_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comments_post
    FOREIGN KEY (post_id) REFERENCES posts(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_comments_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE post_likes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_post_likes_post
    FOREIGN KEY (post_id) REFERENCES posts(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_post_likes_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT uq_post_likes UNIQUE (post_id, user_id)
);

INSERT INTO users (username, password_hash, first_name, last_name, age, gender, photo) VALUES
('admin', '$2b$10$8GpPRUwVU3n2Y4B2fFuXkujFhwOsMyTxr41HZBys0wJ8VeMl5HA2S', 'Adam', 'Novák', 19, 'male', NULL),
('jana', '$2b$10$8GpPRUwVU3n2Y4B2fFuXkujFhwOsMyTxr41HZBys0wJ8VeMl5HA2S', 'Jana', 'Kučerová', 20, 'female', NULL),
('tereza', '$2b$10$8GpPRUwVU3n2Y4B2fFuXkujFhwOsMyTxr41HZBys0wJ8VeMl5HA2S', 'Tereza', 'Svobodová', 18, 'female', NULL);

INSERT INTO posts (user_id, title, content, image, created_at) VALUES
(1, 'Vítejte na StudentBooku', 'První příspěvek na nové studentské síti. Tady budeme sdílet novinky i školní život.', NULL, NOW() - INTERVAL 3 DAY),
(2, 'Příprava na maturitu', 'Dnes jsme si rozdělili práci na backend a frontend. Konečně to začíná dávat smysl.', NULL, NOW() - INTERVAL 2 DAY),
(3, 'Školní projekt', 'Kdo chce, může se večer připojit na call a doladit databázi i responzivní vzhled.', NULL, NOW() - INTERVAL 1 DAY);

INSERT INTO comments (post_id, user_id, content, created_at) VALUES
(1, 2, 'Tohle vypadá jako dobrý začátek.', NOW() - INTERVAL 2 DAY),
(1, 3, 'Hlavně nezapomenout na komentáře a lajky.', NOW() - INTERVAL 1 DAY),
(2, 1, 'Backend můžu vzít já.', NOW() - INTERVAL 1 DAY),
(3, 2, 'Přidám ještě testovací data do databáze.', NOW() - INTERVAL 12 HOUR);

INSERT INTO post_likes (post_id, user_id, created_at) VALUES
(1, 2, NOW() - INTERVAL 2 DAY),
(1, 3, NOW() - INTERVAL 1 DAY),
(2, 1, NOW() - INTERVAL 1 DAY),
(2, 3, NOW() - INTERVAL 10 HOUR),
(3, 1, NOW() - INTERVAL 8 HOUR);
