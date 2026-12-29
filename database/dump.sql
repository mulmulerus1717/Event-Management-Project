
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `parentId` int unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `parentId` (`parentId`),
  CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`parentId`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Technology',NULL),(2,'Programming',1),(3,'JavaScript',2),(4,'Python',2),(5,'Cloud Computing',1),(6,'Design',1),(7,'Music',NULL),(8,'Concerts',7),(9,'Rock',8),(10,'Classical',8),(11,'Jazz',8),(12,'Music Workshops',7),(13,'Sports',NULL),(14,'Cricket',13),(15,'Running',13),(16,'Cycling',13),(17,'Arts and Culture',NULL),(18,'Theatre',17),(19,'Photography',17),(20,'Food and Drink',NULL);
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `event_media` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `eventId` int unsigned NOT NULL,
  `fileName` varchar(100) NOT NULL,
  `originalName` varchar(255) NOT NULL,
  `mimeType` varchar(50) NOT NULL,
  `size` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `eventId` (`eventId`),
  CONSTRAINT `event_media_ibfk_1` FOREIGN KEY (`eventId`) REFERENCES `events` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=59 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `event_media` WRITE;
/*!40000 ALTER TABLE `event_media` DISABLE KEYS */;
INSERT INTO `event_media` VALUES (1,1,'sample-01.png','sample-01.png','image/png',2288),(2,1,'sample-02.png','sample-02.png','image/png',3277),(3,2,'sample-03.png','sample-03.png','image/png',6135),(4,2,'sample-04.png','sample-04.png','image/png',2239),(5,2,'sample-05.png','sample-05.png','image/png',5825),(6,3,'sample-06.png','sample-06.png','image/png',2434),(7,3,'sample-07.png','sample-07.png','image/png',8067),(8,3,'sample-08.png','sample-08.png','image/png',2852),(9,4,'sample-09.png','sample-09.png','image/png',2288),(10,5,'sample-10.png','sample-10.png','image/png',3281),(11,5,'sample-11.png','sample-11.png','image/png',6087),(12,6,'sample-12.png','sample-12.png','image/png',2242),(13,7,'sample-13.png','sample-13.png','image/png',5821),(14,7,'sample-14.png','sample-14.png','image/png',2449),(15,8,'sample-15.png','sample-15.png','image/png',8063),(16,9,'sample-16.png','sample-16.png','image/png',2854),(17,10,'sample-17.png','sample-17.png','image/png',2284),(18,10,'sample-18.png','sample-18.png','image/png',3279),(19,10,'sample-19.png','sample-19.png','image/png',6135),(20,10,'sample-20.png','sample-20.png','image/png',2239),(21,11,'sample-21.png','sample-21.png','image/png',5823),(22,11,'sample-22.png','sample-22.png','image/png',2450),(23,11,'sample-23.png','sample-23.png','image/png',8078),(24,12,'sample-24.png','sample-24.png','image/png',2844),(25,13,'sample-25.png','sample-25.png','image/png',2286),(26,13,'sample-26.png','sample-26.png','image/png',3283),(27,14,'sample-27.png','sample-27.png','image/png',6135),(28,14,'sample-28.png','sample-28.png','image/png',2243),(29,15,'sample-29.png','sample-29.png','image/png',5781),(30,16,'sample-30.png','sample-30.png','image/png',2446),(31,16,'sample-31.png','sample-31.png','image/png',8077),(32,17,'sample-32.png','sample-32.png','image/png',2851),(33,18,'sample-33.png','sample-33.png','image/png',2290),(34,19,'sample-34.png','sample-34.png','image/png',3274),(35,19,'sample-35.png','sample-35.png','image/png',6132),(36,20,'sample-36.png','sample-36.png','image/png',2240),(37,20,'sample-37.png','sample-37.png','image/png',5823),(38,21,'sample-38.png','sample-38.png','image/png',2448),(39,22,'sample-39.png','sample-39.png','image/png',8077),(40,23,'sample-40.png','sample-40.png','image/png',2855),(41,23,'sample-41.png','sample-41.png','image/png',2288),(42,23,'sample-42.png','sample-42.png','image/png',3282),(43,24,'sample-43.png','sample-43.png','image/png',6131),(44,25,'sample-44.png','sample-44.png','image/png',2241),(45,26,'sample-45.png','sample-45.png','image/png',5823),(46,26,'sample-46.png','sample-46.png','image/png',2448),(47,27,'sample-47.png','sample-47.png','image/png',7986),(48,28,'sample-48.png','sample-48.png','image/png',2849),(49,29,'sample-49.png','sample-49.png','image/png',2290),(50,29,'sample-50.png','sample-50.png','image/png',3282),(51,30,'sample-51.png','sample-51.png','image/png',6137),(52,31,'sample-52.png','sample-52.png','image/png',2218),(53,32,'sample-53.png','sample-53.png','image/png',5820),(54,32,'sample-54.png','sample-54.png','image/png',2446),(55,33,'sample-55.png','sample-55.png','image/png',8067),(56,33,'sample-56.png','sample-56.png','image/png',2849),(57,33,'sample-57.png','sample-57.png','image/png',2260),(58,34,'sample-58.png','sample-58.png','image/png',3280);
/*!40000 ALTER TABLE `event_media` ENABLE KEYS */;
UNLOCK TABLES;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `description` text NOT NULL,
  `categoryId` int unsigned NOT NULL,
  `userId` int unsigned NOT NULL,
  `publishAt` datetime NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `events_publish_at` (`publishAt`),
  KEY `events_category_id` (`categoryId`),
  KEY `events_user_id` (`userId`),
  CONSTRAINT `events_ibfk_1` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `events_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
INSERT INTO `events` VALUES (1,'JavaScript Meetup: Async Patterns','Three short talks on promises, async iterators and cancelling work that is no longer needed. Bring a laptop, because the second half is a hands-on session in small groups. Tea and snacks are included, and beginners are welcome.',3,2,'2026-12-28 13:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(2,'Riverside Half Marathon','A flat 21 km course along the river with water stations every 3 km. Number collection opens at 6:00 and the race starts at 7:30. All finishers receive a medal.',15,3,'2026-12-27 11:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(3,'Rock Night at the Old Mill','Four local bands share one stage for an evening of classic and original rock. Doors open at 18:30.',9,2,'2026-12-26 14:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(4,'Cloud Costs Made Simple','Learn to read a cloud bill, find unused resources and set useful alerts. We work through a real, anonymised bill together.',5,3,'2026-12-25 12:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(5,'Weekend Cricket Cup','Eight neighbourhood teams play a friendly knockout tournament. Matches are ten overs a side, and spectators are welcome all day.',14,2,'2026-12-25 12:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(6,'Python for Data Beginners','Load a spreadsheet, clean it and draw your first chart. No programming experience is needed.',4,3,'2026-12-24 15:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(7,'An Evening of Mozart','The city chamber orchestra performs two symphonies and a piano concerto. The programme lasts about two hours with one interval.',10,2,'2026-12-23 13:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(8,'Guitar Basics in One Day','Learn to tune a guitar, play six chords and finish the day with two complete songs. Guitars can be borrowed.',12,3,'2026-12-22 14:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(9,'Open Source Saturday','Make your first contribution to an open source project with help from experienced maintainers.',2,2,'2026-12-21 05:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(10,'Street Food Market','More than thirty stalls bring dishes from around the world to the market square. There are vegetarian and vegan choices at most stalls, live music from noon and a cooking corner for children.',20,3,'2026-12-20 16:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(11,'Portrait Photography Walk','Practise portraits in natural light on a relaxed two-hour walk. Any camera works, including a phone.',19,2,'2026-12-19 04:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(12,'Tech Career Fair','Meet twenty local companies that are hiring developers, testers and designers. Bring printed copies of your CV.',1,3,'2026-12-18 14:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(13,'Jazz on the Terrace','A quartet plays standards and new pieces as the sun goes down. Blankets are provided if it gets cold.',11,2,'2026-12-17 14:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(14,'Hill Climb Cycling Challenge','A timed 12 km climb with 640 metres of ascent. Riders start one minute apart, and a support car follows the last rider.',16,3,'2026-12-16 10:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(15,'Designing Forms People Finish','Why do people give up on forms? We look at labels, error messages and page length, then improve a real form in teams.',6,2,'2026-12-15 12:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(16,'Community Theatre: The Lighthouse','An original one-act play about two keepers and a storm. Stay after the show to talk to the cast.',18,3,'2026-12-14 18:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(17,'Sunrise 5K Fun Run','An easy run through the park for all ages. Walk, jog or run, then join us for breakfast.',15,2,'2026-12-13 00:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(18,'Testing Node.js Applications','Write fast, reliable tests with the test runner built into Node.js. We cover fakes, databases and common mistakes.',3,3,'2026-12-12 15:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(19,'Sourdough Baking Class','Mix, fold and shape your own loaf. You take home a jar of starter and a dough that is ready to bake.',20,2,'2026-12-11 06:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(20,'Black and White Photo Exhibition','Sixty prints by twelve photographers show the city between 1950 and today.',19,3,'2026-12-10 15:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(21,'Indoor Cricket League Final','The two best teams of the season meet in the final. Entry is free, but seats are limited.',14,2,'2026-12-08 13:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(22,'Kubernetes: First Steps','Run a small web application on a local cluster, scale it and update it without downtime.',5,3,'2026-12-06 14:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(23,'Battle of the Bands','Ten student bands have fifteen minutes each to win over the audience. Your vote decides the winner.',9,2,'2026-12-04 15:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(24,'String Quartet at Noon','A free lunchtime concert of forty minutes. Bring your sandwich and take a seat.',10,3,'2026-12-02 16:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(25,'Improvised Comedy Night','Every scene starts with a word from the audience, so no two evenings are alike.',18,2,'2026-11-30 14:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(26,'Gravel Ride and Picnic','A relaxed 45 km ride on quiet forest roads with a long picnic stop. Wide tyres are recommended.',16,3,'2026-11-28 13:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(27,'Automate Boring Tasks with Python','Rename files, read emails and fill in reports with short scripts you can reuse at work the next day.',4,2,'2026-11-25 12:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(28,'Songwriting for Beginners','Turn an idea into a verse and a chorus. No instrument is required.',12,3,'2026-11-22 17:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(29,'Coffee Tasting Tour','Taste coffee from five countries at three small roasters, and learn how roasting changes the flavour.',20,2,'2026-11-19 05:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(30,'Accessible Colours Workshop','Choose colour palettes that look good and can be read by everyone. We test real websites together.',6,3,'2026-11-14 14:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(31,'Open Air Cinema Concert','Cancelled because the venue is closed for repairs.',8,3,'2026-12-23 18:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42','2026-12-29 17:06:42'),(32,'Node.js Conference','Two days of talks and workshops about building servers with Node.js.',3,2,'2028-02-02 04:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(33,'Summer Music Festival','Three stages, twenty-four artists and one long summer weekend.',7,3,'2028-05-12 16:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL),(34,'City Marathon: 10th Edition','The anniversary edition of the marathon follows a completely new course.',15,2,'2028-12-28 02:00:00','2026-12-29 17:06:42','2026-12-29 17:06:42',NULL);
/*!40000 ALTER TABLE `events` ENABLE KEYS */;
UNLOCK TABLES;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `passwordHash` varchar(100) NOT NULL,
  `role` enum('admin','user') NOT NULL DEFAULT 'user',
  `timezone` varchar(64) NOT NULL DEFAULT 'UTC',
  `currentSessionId` varchar(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Portal Admin','admin','$2b$10$PDkDAcB6KqWa9rIrGc0xvO9s0686HdyyDw6Un.zmUyz9II4gqpip6','admin','UTC',NULL),(2,'Asha Patil','asha','$2b$10$qUJcS60M5zH6WXNUk0jXJ.7oQQO5rZqb5vsVk.V6uZJaT3bZytgC2','user','Asia/Kolkata',NULL),(3,'John Miller','john','$2b$10$O6v3zLIckJ1nsowDPek6W.z1erLrobTdvQLylexh7QaI.fmpt/ryG','user','America/New_York',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

