-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: ch_creaciones_publicitarias
-- ------------------------------------------------------
-- Server version	8.0.42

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
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) DEFAULT NULL,
  `estado_activo` tinyint DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES (1,'DTF Textil',1),(2,'DTF UV',1),(3,'Viniles y Adhesivos',1),(4,'Textiles Personalizados',1),(5,'Promocionales',1),(6,'Corporativos',1),(7,'Sublimación',1),(8,'Señalética y Displays',1);
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cotizacion_items`
--

DROP TABLE IF EXISTS `cotizacion_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cotizacion_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cotizacion_id` int NOT NULL,
  `producto_id` int DEFAULT NULL,
  `nombre` varchar(150) NOT NULL,
  `cantidad` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `cotizacion_id` (`cotizacion_id`),
  KEY `producto_id` (`producto_id`),
  CONSTRAINT `cotizacion_items_ibfk_1` FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cotizacion_items_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cotizacion_items`
--

LOCK TABLES `cotizacion_items` WRITE;
/*!40000 ALTER TABLE `cotizacion_items` DISABLE KEYS */;

UNLOCK TABLES;

--
-- Table structure for table `cotizaciones`
--

DROP TABLE IF EXISTS `cotizaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cotizaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `nota` text,
  `estado` enum('nueva','cotizada','cerrada') NOT NULL DEFAULT 'nueva',
  `creado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `cotizaciones_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cotizaciones`
--

LOCK TABLES `cotizaciones` WRITE;
/*!40000 ALTER TABLE `cotizaciones` DISABLE KEYS */;

/*!40000 ALTER TABLE `cotizaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productos`
--

DROP TABLE IF EXISTS `productos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `productos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) DEFAULT NULL,
  `descripcion` text,
  `precio` decimal(10,2) DEFAULT NULL,
  `stock` int DEFAULT '0',
  `imagen` varchar(255) DEFAULT NULL,
  `categoria_id` int DEFAULT NULL,
  `estado_activo` tinyint DEFAULT '1',
  `producto_padre_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `categoria_id` (`categoria_id`),
  KEY `fk_producto_padre` (`producto_padre_id`),
  CONSTRAINT `fk_producto_padre` FOREIGN KEY (`producto_padre_id`) REFERENCES `productos` (`id`) ON DELETE SET NULL,
  CONSTRAINT `productos_ibfk_1` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productos`
--

LOCK TABLES `productos` WRITE;
/*!40000 ALTER TABLE `productos` DISABLE KEYS */;
INSERT INTO `productos` VALUES (1,'DTF Textil A3','Impresión DTF Textil tamaño A3',5.00,100,'dtf_textil_a3.jpg',1,1,NULL),(2,'DTF UV Personalizado','Impresión DTF UV para superficies rígidas',3.50,100,'dtf_uv.jpg',2,1,NULL),(3,'Vinil Adhesivo Metro','Vinil adhesivo para publicidad y decoración',8.00,50,'vinil.jpg',3,1,NULL),(6,'Tote Bag Publicitaria','Bolso ecológico personalizado para empresas y eventos',6.50,100,'totebag.jpg',4,1,NULL),(7,'Bolso de Cambrela','Bolso reutilizable personalizado con logo corporativo',4.50,100,'cambrela.jpg',4,1,NULL),(8,'Hoodie Personalizado','Hoodie estampado con DTF Textil de alta calidad',25.00,50,'hoodie.jpg',4,1,NULL),(9,'Camiseta Acid Wash','Camiseta efecto Acid Wash personalizada',18.00,50,'acidwash.jpg',4,1,NULL),(10,'Camiseta Clásica','Camiseta personalizada para eventos y empresas',12.00,100,'camiseta.jpg',4,1,NULL),(11,'Pines Publicitarios','Pines metálicos personalizados para campañas publicitarias',0.80,500,'pines.jpg',5,1,NULL),(12,'Escarapelas','Escarapelas personalizadas para eventos y acreditaciones',1.20,300,'escarapela.jpg',5,1,NULL),(13,'Porta Credenciales','Porta credenciales personalizados corporativos',2.50,200,'porta_credencial.jpg',5,1,NULL),(14,'Cintas para Credenciales','Lanyards personalizados para empresas e instituciones',1.80,300,'lanyard.jpg',5,1,NULL),(15,'Tomatodo Personalizado','Botellas y tomatodos con impresión personalizada',8.50,100,'tomatodo.jpg',7,1,NULL),(16,'Esfero Publicitario','Esferos promocionales personalizados',0.70,500,'esfero.jpg',5,1,NULL),(17,'Taza Personalizada Premium','Taza sublimada con diseño personalizado',6.00,150,'taza.jpg',7,1,NULL),(18,'Vaso Personalizado','Vaso corporativo personalizado',5.50,150,'vaso.jpg',7,1,NULL),(19,'Llavero Personalizado','Llavero promocional personalizado',1.50,500,'llavero.jpg',5,1,NULL),(20,'Regalo Corporativo','Kit corporativo personalizado para empresas',20.00,50,'regalo_corporativo.jpg',6,1,NULL),(21,'Gorra Publicitaria','Gorra personalizada con logo empresarial',7.50,100,'gorra.jpg',4,1,NULL),(22,'Roll Up Publicitario','Display enrollable para eventos y ferias',65.00,20,'rollup.jpg',8,1,NULL),(23,'X Banner Publicitario','Banner publicitario tipo X',35.00,20,'xbanner.jpg',8,1,NULL),(25,'Kit Ejecutivo Premium','Agenda, esfero y termo personalizado',35.00,30,'kit_ejecutivo.jpg',6,1,NULL),(26,'Agenda Corporativa','Agenda empresarial personalizada',12.00,100,'agenda.jpg',6,1,NULL),(27,'Termo Corporativo','Termo metálico personalizado',10.00,100,'termo.jpg',6,1,NULL),(29,'Mouse Pad Corporativo','Mouse pad personalizado para empresas',5.00,100,'mousepad.jpg',6,1,NULL),(30,'Set Empresarial','Kit promocional corporativo completo',25.00,50,'set_empresarial.jpg',6,1,NULL),(31,'Agendas con Soporte','Agenda tamaño: A5, \r\nmaterial: Cuerina; para grabado laser- serigrafia- dtf uv ; Tela; serigrafia - dtf uv\r\n100 hojas ecológicas a líneas\r\ntapa con función de soporte de celular, compartimiento para bolígrafo y separador de hojas\r\n ',2.99,100,'uploads/1795885800314-93333d81dd7c.jpg',6,1,26),(32,'Vaso térmico Bambú Ecológico','vaso térmico de bambú para serigrafia, dtf uv, grabación laser. 600 ml',16.00,4,'uploads/1796773639160-b954b7e9af94.jpg',5,1,18);
/*!40000 ALTER TABLE `productos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `rol` varchar(50) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `estado_activo` tinyint DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;

/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-15 19:36:53
