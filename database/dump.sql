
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
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Technology',NULL),(2,'Programming',1),(3,'JavaScript',2),(4,'Python',2),(5,'Cloud Computing',1),(6,'Music',NULL),(7,'Concerts',6),(8,'Rock',7),(9,'Classical',7),(10,'Workshops',6),(11,'Sports',NULL),(12,'Cricket',11),(13,'Running',11);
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
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `event_media` WRITE;
/*!40000 ALTER TABLE `event_media` DISABLE KEYS */;
INSERT INTO `event_media` VALUES (1,1,'sample-01.png','sample-01.png','image/png',1478),(2,1,'sample-02.png','sample-02.png','image/png',1558),(3,2,'sample-03.png','sample-03.png','image/png',1485),(4,3,'sample-04.png','sample-04.png','image/png',1663),(5,3,'sample-05.png','sample-05.png','image/png',1650),(6,3,'sample-06.png','sample-06.png','image/png',1501),(7,4,'sample-07.png','sample-07.png','image/png',1570),(8,5,'sample-08.png','sample-08.png','image/png',1627),(9,5,'sample-09.png','sample-09.png','image/png',1478),(10,6,'sample-10.png','sample-10.png','image/png',1558),(11,7,'sample-11.png','sample-11.png','image/png',1485),(12,8,'sample-12.png','sample-12.png','image/png',1663),(13,9,'sample-13.png','sample-13.png','image/png',1650),(14,10,'sample-14.png','sample-14.png','image/png',1501),(15,11,'sample-15.png','sample-15.png','image/png',1570),(16,12,'sample-16.png','sample-16.png','image/png',1627),(17,13,'sample-17.png','sample-17.png','image/png',1478),(18,13,'sample-18.png','sample-18.png','image/png',1558),(19,14,'sample-19.png','sample-19.png','image/png',1485);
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
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
INSERT INTO `events` VALUES (1,'JavaScript Meetup','JavaScript Meetup is a sample event. Join us and bring your friends!',3,2,'2026-12-28 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(2,'City Marathon','City Marathon is a sample event. Join us and bring your friends!',13,3,'2026-12-27 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(3,'Rock Night Live','Rock Night Live is a sample event. Join us and bring your friends!',8,2,'2026-12-26 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(4,'Cloud Basics Workshop','Cloud Basics Workshop is a sample event. Join us and bring your friends!',5,3,'2026-12-24 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(5,'Weekend Cricket Cup','Weekend Cricket Cup is a sample event. Join us and bring your friends!',12,2,'2026-12-22 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(6,'Python for Beginners','Python for Beginners is a sample event. Join us and bring your friends!',4,3,'2026-12-20 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(7,'Classical Evening','Classical Evening is a sample event. Join us and bring your friends!',9,2,'2026-12-17 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(8,'Guitar Workshop','Guitar Workshop is a sample event. Join us and bring your friends!',10,3,'2026-12-14 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(9,'Open Source Day','Open Source Day is a sample event. Join us and bring your friends!',2,2,'2026-12-09 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(10,'Tech Career Fair','Tech Career Fair is a sample event. Join us and bring your friends!',1,3,'2026-11-29 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(11,'Cancelled Concert','Cancelled Concert is a sample event. Join us and bring your friends!',7,3,'2026-12-25 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04','2026-12-29 16:51:04'),(12,'Node.js Conference','Node.js Conference is a sample event. Join us and bring your friends!',3,2,'2028-02-02 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(13,'Summer Music Festival','Summer Music Festival is a sample event. Join us and bring your friends!',6,3,'2028-05-12 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL),(14,'Future Sports Gala','Future Sports Gala is a sample event. Join us and bring your friends!',11,2,'2036-12-26 16:00:00','2026-12-29 16:51:04','2026-12-29 16:51:04',NULL);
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
INSERT INTO `users` VALUES (1,'Portal Admin','admin','$2b$10$1DFR.KbAxRh2R6ckK5.cue/0VLHXsOud./PvoZm3zVmtcOJ.pYz7C','admin','UTC',NULL),(2,'Asha Patil','asha','$2b$10$enEbtQVVRNUg/x/tbQIHVOKTRCNYDNdSjY9HBbjk/BuRNiP961C9W','user','Asia/Kolkata',NULL),(3,'John Miller','john','$2b$10$LXcgENk/wYMGBeJg9ZdX7.xucGQm3xvB3hnDgdRNErhx/EjzI/pHW','user','America/New_York',NULL);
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

