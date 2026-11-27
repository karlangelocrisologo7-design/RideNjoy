-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: ridenjoy
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `ridenjoy`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ridenjoy` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `ridenjoy`;

--
-- Table structure for table `driver`
--

DROP TABLE IF EXISTS `driver`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `driver` (
  `DriverID` int(11) NOT NULL AUTO_INCREMENT,
  `UserID` int(11) NOT NULL,
  `LicenseNumber` varchar(20) NOT NULL,
  `LicenseExpiry` date NOT NULL,
  `DriverStatus` enum('Available','OnTrip','Offline') NOT NULL DEFAULT 'Offline',
  PRIMARY KEY (`DriverID`),
  UNIQUE KEY `IDX_50e3eab73acb934e4722d1780b` (`UserID`),
  UNIQUE KEY `IDX_ae534d6d5c6e9af1731adf1cdb` (`LicenseNumber`),
  UNIQUE KEY `REL_50e3eab73acb934e4722d1780b` (`UserID`),
  CONSTRAINT `FK_50e3eab73acb934e4722d1780b5` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `driver`
--

LOCK TABLES `driver` WRITE;
/*!40000 ALTER TABLE `driver` DISABLE KEYS */;
INSERT INTO `driver` (`DriverID`, `UserID`, `LicenseNumber`, `LicenseExpiry`, `DriverStatus`) VALUES (1,2,'N03-12-345678','2028-05-30','Available'),(2,3,'N04-15-987654','2027-11-12','OnTrip');
/*!40000 ALTER TABLE `driver` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification`
--

DROP TABLE IF EXISTS `notification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notification` (
  `NotificationID` int(11) NOT NULL AUTO_INCREMENT,
  `UserID` int(11) NOT NULL,
  `Title` varchar(100) NOT NULL,
  `Message` varchar(255) NOT NULL,
  `NotificationType` enum('Arrival','Delay','RouteUpdate','System') NOT NULL,
  `IsRead` tinyint(4) NOT NULL DEFAULT 0,
  `SentAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`NotificationID`),
  KEY `FK_a40d21f25165a4b79b2db230443` (`UserID`),
  CONSTRAINT `FK_a40d21f25165a4b79b2db230443` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification`
--

LOCK TABLES `notification` WRITE;
/*!40000 ALTER TABLE `notification` DISABLE KEYS */;
INSERT INTO `notification` (`NotificationID`, `UserID`, `Title`, `Message`, `NotificationType`, `IsRead`, `SentAt`) VALUES (1,4,'Jeepney arriving','NBC 1234 (Dasmariñas - Alabang) is about 5 minutes away from Pala-pala Terminal.','Arrival',0,'2026-11-27 15:47:56.796000'),(2,4,'Heavy traffic','Trips on Dasmariñas - Alabang are delayed by about 15 minutes near Zapote.','Delay',1,'2026-11-27 13:50:56.803000'),(3,5,'Welcome to RideNJoy','Search a route and track your ride in real time.','System',0,'2026-11-26 15:50:56.806000');
/*!40000 ALTER TABLE `notification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `route`
--

DROP TABLE IF EXISTS `route`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `route` (
  `RouteID` int(11) NOT NULL AUTO_INCREMENT,
  `RouteName` varchar(100) NOT NULL,
  `Origin` varchar(100) NOT NULL,
  `Destination` varchar(100) NOT NULL,
  `DistanceKm` decimal(5,2) NOT NULL,
  `BaseFare` decimal(7,2) NOT NULL,
  `IsActive` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`RouteID`),
  UNIQUE KEY `IDX_c4d5fd97c594bfd3bb540a9dca` (`RouteName`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `route`
--

LOCK TABLES `route` WRITE;
/*!40000 ALTER TABLE `route` DISABLE KEYS */;
INSERT INTO `route` (`RouteID`, `RouteName`, `Origin`, `Destination`, `DistanceKm`, `BaseFare`, `IsActive`) VALUES (1,'Dasmariñas - Alabang','Pala-pala Terminal, Dasmariñas','Alabang Town Center',18.50,45.00,1),(2,'Dasmariñas - Imus','Pala-pala Terminal, Dasmariñas','Imus Public Market',11.20,30.00,1),(3,'Dasmariñas - Tagaytay','Pala-pala Terminal, Dasmariñas','Tagaytay Rotonda',32.00,70.00,1);
/*!40000 ALTER TABLE `route` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `routestop`
--

DROP TABLE IF EXISTS `routestop`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `routestop` (
  `RouteStopID` int(11) NOT NULL AUTO_INCREMENT,
  `RouteID` int(11) NOT NULL,
  `StopID` int(11) NOT NULL,
  `StopOrder` int(11) NOT NULL,
  PRIMARY KEY (`RouteStopID`),
  UNIQUE KEY `UQ_RouteStop_RouteID_StopOrder` (`RouteID`,`StopOrder`),
  KEY `FK_be8d4cdeafc195c3a60bf8a602d` (`StopID`),
  CONSTRAINT `FK_be8d4cdeafc195c3a60bf8a602d` FOREIGN KEY (`StopID`) REFERENCES `stop` (`StopID`) ON UPDATE NO ACTION,
  CONSTRAINT `FK_ec3da10df8d6fd0fad14b15caec` FOREIGN KEY (`RouteID`) REFERENCES `route` (`RouteID`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `routestop`
--

LOCK TABLES `routestop` WRITE;
/*!40000 ALTER TABLE `routestop` DISABLE KEYS */;
INSERT INTO `routestop` (`RouteStopID`, `RouteID`, `StopID`, `StopOrder`) VALUES (1,1,1,1),(2,1,2,2),(3,1,5,3),(4,1,4,4),(5,2,1,1),(6,2,3,2),(7,3,1,1),(8,3,6,2);
/*!40000 ALTER TABLE `routestop` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stop`
--

DROP TABLE IF EXISTS `stop`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `stop` (
  `StopID` int(11) NOT NULL AUTO_INCREMENT,
  `StopName` varchar(100) NOT NULL,
  `Latitude` decimal(9,6) NOT NULL,
  `Longitude` decimal(9,6) NOT NULL,
  `Landmark` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`StopID`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stop`
--

LOCK TABLES `stop` WRITE;
/*!40000 ALTER TABLE `stop` DISABLE KEYS */;
INSERT INTO `stop` (`StopID`, `StopName`, `Latitude`, `Longitude`, `Landmark`) VALUES (1,'Pala-pala Terminal',14.329400,120.936700,'Beside the public market'),(2,'SM Dasmariñas',14.300600,120.956300,'Main entrance, Aguinaldo Hwy'),(3,'Imus Public Market',14.429700,120.936700,'Near Imus Cathedral'),(4,'Alabang Town Center',14.424500,121.029000,'Jeepney bay, Madrigal Ave'),(5,'Zapote Junction',14.461400,120.964900,'Below the Zapote flyover'),(6,'Tagaytay Rotonda',14.115300,120.962100,'Beside the rotunda park');
/*!40000 ALTER TABLE `stop` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user` (
  `UserID` int(11) NOT NULL AUTO_INCREMENT,
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `PasswordHash` varchar(255) NOT NULL,
  `PhoneNumber` varchar(13) NOT NULL,
  `Role` enum('Passenger','Driver','Admin') NOT NULL DEFAULT 'Passenger',
  `IsActive` tinyint(4) NOT NULL DEFAULT 1,
  `CreatedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`UserID`),
  UNIQUE KEY `IDX_b7eee57d84fb7ed872e660197f` (`Email`),
  UNIQUE KEY `IDX_2ddeba85955d64cfb2584c9121` (`PhoneNumber`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` (`UserID`, `FirstName`, `LastName`, `Email`, `PasswordHash`, `PhoneNumber`, `Role`, `IsActive`, `CreatedAt`) VALUES (1,'Transport','Administrator','admin@ridenjoy.test','$2b$10$pr5rADb0lF68XzXmr.RbYOb4CbmipwmYv8E.IiOVL.YiDltnbmqnq','+639170000001','Admin',1,'2026-10-28 15:50:56.807000'),(2,'Ramon','Villanueva','ramon.villanueva@ridenjoy.test','$2b$10$t4YLt8.BEDc2JxCj3uoyKubj6HpuAXv4KIbMdYdh3lc5VKxGH1G1C','+639170000002','Driver',1,'2026-10-28 15:50:56.807000'),(3,'Jose','Dizon','jose.dizon@ridenjoy.test','$2b$10$58sKaOhM9oOx.YlZJ0UK8OVc0xW3MEw20E9mvKsig39ivTQPIqvs.','+639170000003','Driver',1,'2026-10-28 15:50:56.807000'),(4,'Maria','Santos','maria.santos@ridenjoy.test','$2b$10$ZqXG.RbDwZZBRqOdCH.JLOcgCNej12OkcUXhxwrF86SYHEERFWr4i','+639171234567','Passenger',1,'2026-10-28 15:50:56.807000'),(5,'Ana','Reyes','ana.reyes@ridenjoy.test','$2b$10$SFfRfbbCZo6Cn.Z9Jx/JROPHkYI17mNHoKuS7oIdKRO50FYSpL9JG','+639181112222','Passenger',1,'2026-10-28 15:50:56.807000');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehicle`
--

DROP TABLE IF EXISTS `vehicle`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vehicle` (
  `VehicleID` int(11) NOT NULL AUTO_INCREMENT,
  `PlateNumber` varchar(10) NOT NULL,
  `VehicleType` enum('Jeepney','Bus','UV Express','Tricycle') NOT NULL,
  `Capacity` int(11) NOT NULL,
  `VehicleStatus` enum('Active','Maintenance','Inactive') NOT NULL DEFAULT 'Active',
  `DriverID` int(11) DEFAULT NULL,
  `RouteID` int(11) DEFAULT NULL,
  PRIMARY KEY (`VehicleID`),
  UNIQUE KEY `IDX_9b04b522e314a9ff8139dc8a95` (`PlateNumber`),
  UNIQUE KEY `IDX_eab06521b7f9bf99ef941b7e92` (`DriverID`),
  UNIQUE KEY `REL_eab06521b7f9bf99ef941b7e92` (`DriverID`),
  KEY `FK_beb147e2d9d4b76a142348f0544` (`RouteID`),
  CONSTRAINT `FK_beb147e2d9d4b76a142348f0544` FOREIGN KEY (`RouteID`) REFERENCES `route` (`RouteID`) ON UPDATE NO ACTION,
  CONSTRAINT `FK_eab06521b7f9bf99ef941b7e921` FOREIGN KEY (`DriverID`) REFERENCES `driver` (`DriverID`) ON DELETE SET NULL ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehicle`
--

LOCK TABLES `vehicle` WRITE;
/*!40000 ALTER TABLE `vehicle` DISABLE KEYS */;
INSERT INTO `vehicle` (`VehicleID`, `PlateNumber`, `VehicleType`, `Capacity`, `VehicleStatus`, `DriverID`, `RouteID`) VALUES (1,'NBC 1234','Jeepney',22,'Active',1,1),(2,'DAA 5678','Jeepney',20,'Active',2,1),(3,'UVX 9012','UV Express',16,'Maintenance',NULL,2),(4,'TGY 3456','Bus',50,'Active',NULL,3);
/*!40000 ALTER TABLE `vehicle` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehiclelocation`
--

DROP TABLE IF EXISTS `vehiclelocation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vehiclelocation` (
  `LocationID` bigint(20) NOT NULL AUTO_INCREMENT,
  `VehicleID` int(11) NOT NULL,
  `Latitude` decimal(9,6) NOT NULL,
  `Longitude` decimal(9,6) NOT NULL,
  `SpeedKph` decimal(5,2) NOT NULL,
  `RecordedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`LocationID`),
  KEY `IDX_VehicleLocation_Vehicle_Time` (`VehicleID`,`RecordedAt`),
  CONSTRAINT `FK_ec4a7c775b6b514558b3be372ce` FOREIGN KEY (`VehicleID`) REFERENCES `vehicle` (`VehicleID`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehiclelocation`
--

LOCK TABLES `vehiclelocation` WRITE;
/*!40000 ALTER TABLE `vehiclelocation` DISABLE KEYS */;
INSERT INTO `vehiclelocation` (`LocationID`, `VehicleID`, `Latitude`, `Longitude`, `SpeedKph`, `RecordedAt`) VALUES (1,1,14.329400,120.936700,0.00,'2026-11-27 15:38:56.771000'),(2,1,14.310100,120.950200,28.40,'2026-11-27 15:42:56.778000'),(3,1,14.331200,120.940100,32.50,'2026-11-27 15:48:56.785000'),(4,2,14.440100,120.963000,35.20,'2026-11-27 15:44:56.789000'),(5,2,14.461400,120.964900,18.70,'2026-11-27 15:49:56.792000');
/*!40000 ALTER TABLE `vehiclelocation` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'ridenjoy'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-27 15:50:56
