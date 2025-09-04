-- MySQL dump 10.13  Distrib 8.0.18, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: distributed_sys
-- ------------------------------------------------------
-- Server version	8.0.18

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `device`
--

DROP TABLE IF EXISTS `device`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `device` (
  `DNo` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `X_coordinate` float DEFAULT NULL,
  `Y_coordinate` float DEFAULT NULL,
  `ipaddress` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `img` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` tinyint(1) DEFAULT NULL,
  `DCNo` int(11) DEFAULT NULL,
  `ModelNo` int(11) DEFAULT NULL,
  `RNo` int(11) DEFAULT NULL,
  `TeamNo` int(11) DEFAULT NULL,
  `CNo` int(11) DEFAULT NULL,
  `last_active` datetime DEFAULT NULL,
  PRIMARY KEY (`DNo`),
  KEY `DCNo` (`DCNo`),
  KEY `ModelNo` (`ModelNo`),
  KEY `RNo` (`RNo`),
  KEY `TeamNo` (`TeamNo`),
  KEY `CNo` (`CNo`),
  CONSTRAINT `device_ibfk_1` FOREIGN KEY (`DCNo`) REFERENCES `deviceclass` (`DCNo`),
  CONSTRAINT `device_ibfk_2` FOREIGN KEY (`ModelNo`) REFERENCES `model` (`ModelNo`),
  CONSTRAINT `device_ibfk_3` FOREIGN KEY (`RNo`) REFERENCES `role` (`RNo`),
  CONSTRAINT `device_ibfk_4` FOREIGN KEY (`TeamNo`) REFERENCES `team` (`TeamNo`),
  CONSTRAINT `device_ibfk_5` FOREIGN KEY (`CNo`) REFERENCES `cluster` (`CNo`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `device`
--

LOCK TABLES `device` WRITE;
/*!40000 ALTER TABLE `device` DISABLE KEYS */;
INSERT INTO `device` VALUES (1,'侦察无人机1',22.531,114.083,'192.168.1.3',NULL,0,1,2,1,1,1,'2025-08-04 11:05:46'),(2,'侦察无人机2',22.5305,114.081,'192.168.1.4',NULL,0,1,2,1,1,1,'2025-08-04 11:05:46'),(3,'运输无人机1',22.5318,114.082,'192.168.1.5',NULL,0,1,1,3,1,1,'2025-08-04 11:05:46'),(4,'计算无人机1',22.5344,114.084,'192.168.1.6',NULL,0,1,1,2,1,1,'2025-08-04 11:05:46'),(5,'运输无人车1',22.5354,114.084,'192.168.1.7',NULL,0,2,2,3,1,1,'2025-08-04 11:05:46'),(6,'侦察无人车1',22.3493,113.58,'192.168.1.8',NULL,0,2,1,1,1,1,'2025-08-04 11:05:46'),(9,'Device_9',22.5354,114.087,'0.0.0.0','default.png',0,1,1,1,1,NULL,NULL);
/*!40000 ALTER TABLE `device` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-09-03 21:54:57
