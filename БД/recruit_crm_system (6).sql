-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1:3306
-- Час створення: Трв 06 2026 р., 12:10
-- Версія сервера: 8.0.30
-- Версія PHP: 7.4.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База даних: `recruit_crm_system`
--

-- --------------------------------------------------------

--
-- Структура таблиці `applications`
--

CREATE TABLE `applications` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `from_organization_id` int NOT NULL,
  `target_organization_id` int NOT NULL,
  `position_id` int DEFAULT NULL,
  `application_type` enum('to_recruiting_center','to_tcc','to_military_unit') COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','in_review','approved','rejected','redirected','closed') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `recommendation_letter_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `recommendation_letter_issue_date` date DEFAULT NULL,
  `recommendation_letter_file_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `recruiter_comment` text COLLATE utf8mb4_unicode_ci,
  `tcc_comment` text COLLATE utf8mb4_unicode_ci,
  `unit_comment` text COLLATE utf8mb4_unicode_ci,
  `created_by` int NOT NULL,
  `reviewed_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewed_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `applications`
--

INSERT INTO `applications` (`id`, `recruit_id`, `from_organization_id`, `target_organization_id`, `position_id`, `application_type`, `status`, `recommendation_letter_number`, `recommendation_letter_issue_date`, `recommendation_letter_file_path`, `recruiter_comment`, `tcc_comment`, `unit_comment`, `created_by`, `reviewed_by`, `created_at`, `reviewed_at`) VALUES
(1, 2, 1, 2, 4, 'to_tcc', 'in_review', NULL, NULL, NULL, 'відсутні', 'взяли в роботу ', NULL, 1, 1, '2026-05-02 06:01:57', '2026-05-02 06:02:54'),
(2, 2, 2, 3, 5, 'to_military_unit', 'approved', NULL, NULL, NULL, NULL, NULL, NULL, 1, 5, '2026-05-02 06:07:40', '2026-05-02 08:10:09'),
(3, 1, 1, 2, 2, 'to_tcc', 'in_review', NULL, NULL, NULL, 'від', NULL, NULL, 6, NULL, '2026-05-02 08:16:38', NULL);

-- --------------------------------------------------------

--
-- Структура таблиці `application_transfers`
--

CREATE TABLE `application_transfers` (
  `id` int NOT NULL,
  `application_id` int NOT NULL,
  `from_organization_id` int NOT NULL,
  `to_organization_id` int NOT NULL,
  `transfer_reason` text COLLATE utf8mb4_unicode_ci,
  `created_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Структура таблиці `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `organization_id` int DEFAULT NULL,
  `action` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_type` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_id` int DEFAULT NULL,
  `old_data` json DEFAULT NULL,
  `new_data` json DEFAULT NULL,
  `ip_address` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `user_id`, `organization_id`, `action`, `entity_type`, `entity_id`, `old_data`, `new_data`, `ip_address`, `user_agent`, `created_at`) VALUES
(1, 1, 1, 'CREATE', 'recruit', 2, NULL, '{\"phone\": \"0994152594\", \"full_name\": \"Іванов Олег Петрович \", \"desired_position\": \"БПЛА\"}', NULL, NULL, '2026-05-02 05:47:12'),
(2, 1, NULL, 'SCREENING_RUN', 'recruit', 2, NULL, '{\"results_count\": 5}', NULL, NULL, '2026-05-02 05:47:58'),
(3, 1, 3, 'UPDATE', 'user', 4, NULL, '{\"role\": \"military_unit_worker\", \"email\": \"unit@example.com\", \"full_name\": \"Представник частини\", \"is_active\": true}', NULL, NULL, '2026-05-02 05:49:51'),
(4, 1, 2, 'UPDATE', 'user', 3, NULL, '{\"role\": \"tcc_worker\", \"email\": \"tcc@example.com\", \"full_name\": \"Працівник ТЦК\", \"is_active\": true}', NULL, NULL, '2026-05-02 06:01:10'),
(5, 1, 1, 'CREATE', 'application', 1, NULL, '{\"recruit_id\": \"2\", \"position_id\": \"4\", \"application_type\": \"to_tcc\", \"target_organization_id\": \"2\"}', NULL, NULL, '2026-05-02 06:01:57'),
(6, 1, 1, 'UPDATE', 'application', 1, NULL, '{\"status\": \"in_review\", \"recruit_id\": 2, \"position_id\": 4, \"target_organization_id\": 2}', NULL, NULL, '2026-05-02 06:02:53'),
(7, 1, NULL, 'CREATE', 'military_accounting_data', 1, NULL, '{\"tcc_name\": \"Бориспіль\", \"vos_code\": \"209\", \"rank_name\": \"солдат\", \"recruit_id\": \"1\", \"oberig_number\": \"312324235234634635463\", \"accounting_category\": \"військовозоюовязани\"}', NULL, NULL, '2026-05-02 06:04:22'),
(8, 1, NULL, 'UPDATE', 'military_accounting_data', 1, NULL, '{\"tcc_name\": \"Бориспіль\", \"vos_code\": \"209\", \"rank_name\": \"солдат\", \"recruit_id\": \"2\", \"oberig_number\": \"312324235234634635463\", \"accounting_category\": \"військовозоюовязани\"}', NULL, NULL, '2026-05-02 06:04:38'),
(9, 1, NULL, 'CREATE', 'military_accounting_data', 2, NULL, '{\"tcc_name\": \"Київ\", \"vos_code\": \"232\", \"rank_name\": \"солдат\", \"recruit_id\": \"2\", \"oberig_number\": \"12433452345324523\", \"accounting_category\": \"військовозобовязаний\"}', NULL, NULL, '2026-05-02 06:05:41'),
(10, 1, NULL, 'CREATE', 'recruit_document', 1, NULL, '{\"file_name\": \"123231232323\", \"file_path\": \"C:\\\\OSPanel\\\\domains\\\\recruit_crm_system\\\\frontend\", \"recruit_id\": \"2\", \"document_type\": \"rnokpp\"}', NULL, NULL, '2026-05-02 06:06:31'),
(11, 1, 2, 'CREATE', 'application', 2, NULL, '{\"recruit_id\": \"2\", \"position_id\": \"2\", \"application_type\": \"to_military_unit\", \"target_organization_id\": \"3\"}', NULL, NULL, '2026-05-02 06:07:40'),
(12, 1, NULL, 'CREATE', 'recruit_health', 1, NULL, '{\"recruit_id\": \"2\", \"fitness_level\": \"medium\", \"general_health_status\": \"Задовільний\"}', NULL, NULL, '2026-05-02 06:08:43'),
(13, 1, NULL, 'CREATE', 'psychological_profile', 1, NULL, '{\"recruit_id\": \"2\", \"psychologist_id\": 1, \"motivation_level\": \"medium\", \"stress_resistance\": \"medium\"}', NULL, NULL, '2026-05-02 06:09:06'),
(14, 1, NULL, 'CREATE', 'interview', 1, NULL, '{\"scheduled_at\": \"2026-05-02T10:10\", \"application_id\": \"2\", \"interview_type\": \"commander_interview\", \"interviewer_id\": \"4\"}', NULL, NULL, '2026-05-02 06:10:03'),
(15, 1, NULL, 'UPDATE', 'interview', 1, NULL, '{\"status\": \"completed\", \"is_successful\": \"1\", \"application_id\": 2, \"interview_type\": \"commander_interview\", \"interviewer_id\": 4}', NULL, NULL, '2026-05-02 06:10:23'),
(16, 1, 1, 'UPDATE', 'organization', 1, NULL, '{\"code\": \"RC-001\", \"name\": \"Рекрутинговий центр\", \"is_active\": true, \"organization_type\": \"recruiting_center\"}', NULL, NULL, '2026-05-02 06:29:41'),
(17, 1, 3, 'CREATE', 'position', 6, NULL, '{\"title\": \"Водій\", \"priority\": \"medium\", \"needed_count\": \"4\"}', NULL, NULL, '2026-05-02 07:24:34'),
(18, 5, 2, 'UPDATE', 'application', 2, NULL, '{\"status\": \"approved\", \"recruit_id\": 2, \"position_id\": 2, \"target_organization_id\": 3}', NULL, NULL, '2026-05-02 07:56:55'),
(19, 5, 3, 'UPDATE', 'position', 2, NULL, '{\"title\": \"Водій\", \"priority\": \"high\", \"is_active\": 1, \"needed_count\": \"1\"}', NULL, NULL, '2026-05-02 08:09:35'),
(20, 5, 2, 'UPDATE', 'application', 2, NULL, '{\"status\": \"approved\", \"recruit_id\": 2, \"position_id\": \"5\", \"target_organization_id\": 3}', NULL, NULL, '2026-05-02 08:10:08'),
(21, 1, NULL, 'UPDATE', 'military_accounting_data', 1, NULL, '{\"tcc_name\": \"Бориспіль\", \"vos_code\": \"209\", \"rank_name\": \"солдат\", \"recruit_id\": 1, \"oberig_number\": \"312324235234634635463\", \"accounting_category\": \"військовозоюовязани\"}', NULL, NULL, '2026-05-02 08:11:11'),
(22, 6, 1, 'CREATE', 'application', 3, NULL, '{\"recruit_id\": \"1\", \"position_id\": \"2\", \"application_type\": \"to_tcc\", \"from_organization_id\": 1, \"target_organization_id\": \"2\"}', NULL, NULL, '2026-05-02 08:16:38'),
(23, 1, NULL, 'CREATE', 'interview', 2, NULL, '{\"scheduled_at\": \"2026-05-01T12:28\", \"application_id\": \"3\", \"interview_type\": \"psychological_assessment\", \"interviewer_id\": \"5\"}', NULL, NULL, '2026-05-02 08:27:19'),
(24, 1, NULL, 'CREATE', 'interview', 3, NULL, '{\"scheduled_at\": \"2026-05-02T13:30\", \"application_id\": \"3\", \"interview_type\": \"psychological_assessment\", \"interviewer_id\": \"4\"}', NULL, NULL, '2026-05-02 08:28:18'),
(25, 1, NULL, 'UPDATE', 'interview', 3, NULL, '{\"status\": \"completed\", \"is_successful\": \"1\", \"application_id\": 3, \"interview_type\": \"psychological_assessment\", \"interviewer_id\": 4}', NULL, NULL, '2026-05-02 08:28:52'),
(26, 1, NULL, 'UPDATE', 'interview', 2, NULL, '{\"status\": \"completed\", \"is_successful\": \"1\", \"application_id\": 3, \"interview_type\": \"psychological_assessment\", \"interviewer_id\": 5}', NULL, NULL, '2026-05-02 08:29:01'),
(27, 1, NULL, 'CREATE', 'recruit_document', 2, NULL, '{\"file_name\": \"111\", \"file_path\": \"C:\\\\OSPanel\\\\domains\\\\recruit_crm_system\\\\frontend\", \"recruit_id\": \"1\", \"document_type\": \"education_document\"}', NULL, NULL, '2026-05-02 08:35:00'),
(28, 1, NULL, 'UPDATE', 'military_accounting_data', 1, NULL, '{\"tcc_name\": \"Бориспіль\", \"vos_code\": \"209\", \"rank_name\": \"солдат\", \"recruit_id\": 1, \"oberig_number\": \"312324235233\", \"accounting_category\": \"військовозоюовязани\"}', NULL, NULL, '2026-05-02 08:35:35'),
(29, 1, NULL, 'CREATE', 'psychological_profile', 2, NULL, '{\"recruit_id\": \"1\", \"psychologist_id\": 1, \"motivation_level\": \"high\", \"stress_resistance\": \"high\"}', NULL, NULL, '2026-05-02 08:36:56');

-- --------------------------------------------------------

--
-- Структура таблиці `driver_categories`
--

CREATE TABLE `driver_categories` (
  `id` int NOT NULL,
  `code` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `driver_categories`
--

INSERT INTO `driver_categories` (`id`, `code`, `name`) VALUES
(1, 'A', 'Мотоцикли'),
(2, 'B', 'Легкові автомобілі'),
(3, 'C', 'Вантажні автомобілі'),
(4, 'D', 'Автобуси'),
(5, 'BE', 'Легковий автомобіль з причепом'),
(6, 'CE', 'Вантажний автомобіль з причепом');

-- --------------------------------------------------------

--
-- Структура таблиці `interviews`
--

CREATE TABLE `interviews` (
  `id` int NOT NULL,
  `application_id` int NOT NULL,
  `interviewer_id` int NOT NULL,
  `interview_type` enum('hr_screening','psychological_assessment','commander_interview') COLLATE utf8mb4_unicode_ci NOT NULL,
  `format` enum('online','offline') COLLATE utf8mb4_unicode_ci NOT NULL,
  `scheduled_at` datetime NOT NULL,
  `status` enum('scheduled','completed','cancelled','rescheduled') COLLATE utf8mb4_unicode_ci DEFAULT 'scheduled',
  `feedback_notes` text COLLATE utf8mb4_unicode_ci,
  `is_successful` tinyint(1) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `interviews`
--

INSERT INTO `interviews` (`id`, `application_id`, `interviewer_id`, `interview_type`, `format`, `scheduled_at`, `status`, `feedback_notes`, `is_successful`, `created_at`) VALUES
(1, 2, 4, 'commander_interview', 'online', '2026-05-02 07:10:00', 'completed', NULL, 1, '2026-05-02 06:10:03'),
(2, 3, 5, 'psychological_assessment', 'online', '2026-05-01 09:28:00', 'completed', NULL, 1, '2026-05-02 08:27:18'),
(3, 3, 4, 'psychological_assessment', 'online', '2026-05-02 10:30:00', 'completed', NULL, 1, '2026-05-02 08:28:18');

-- --------------------------------------------------------

--
-- Структура таблиці `military_accounting_data`
--

CREATE TABLE `military_accounting_data` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `accounting_category` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tcc_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rank_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vos_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `oberig_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `military_specialty` text COLLATE utf8mb4_unicode_ci,
  `removal_basis` text COLLATE utf8mb4_unicode_ci,
  `police_request_reason` text COLLATE utf8mb4_unicode_ci,
  `police_request_date` date DEFAULT NULL,
  `vlk_resolution` text COLLATE utf8mb4_unicode_ci,
  `vlk_date` date DEFAULT NULL,
  `disability_group` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `disability_reason` text COLLATE utf8mb4_unicode_ci,
  `disability_valid_until` date DEFAULT NULL,
  `data_updated_at` date DEFAULT NULL,
  `created_by` int NOT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `military_accounting_data`
--

INSERT INTO `military_accounting_data` (`id`, `recruit_id`, `accounting_category`, `tcc_name`, `rank_name`, `vos_code`, `oberig_number`, `military_specialty`, `removal_basis`, `police_request_reason`, `police_request_date`, `vlk_resolution`, `vlk_date`, `disability_group`, `disability_reason`, `disability_valid_until`, `data_updated_at`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 1, 'військовозоюовязани', 'Бориспіль', 'солдат', '209', '312324235233', 'водій', NULL, NULL, NULL, 'придатний', '2026-04-28', 'відсутня', NULL, NULL, '2026-04-28', 1, 1, '2026-05-02 06:04:22', '2026-05-02 08:35:35'),
(2, 2, 'військовозобовязаний', 'Київ', 'солдат', '232', '12433452345324523', 'гранатомет', NULL, NULL, NULL, 'придатний', '2026-05-01', 'відсутня', NULL, NULL, NULL, 1, 1, '2026-05-02 06:05:41', NULL);

-- --------------------------------------------------------

--
-- Структура таблиці `military_position_catalog`
--

CREATE TABLE `military_position_catalog` (
  `id` int NOT NULL,
  `position_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rank_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` enum('рядовий склад','сержантський склад','старшинський склад','офіцерський склад','інше') COLLATE utf8mb4_unicode_ci DEFAULT 'інше',
  `vos_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `military_specialty` text COLLATE utf8mb4_unicode_ci,
  `tariff_grade` int DEFAULT NULL,
  `position_group` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `position_type` enum('бойова','технічна','медична','штабна','логістична','зв’язок','водійська','бпла','інше') COLLATE utf8mb4_unicode_ci DEFAULT 'інше',
  `source_document` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT 'Наказ МОУ №317 від 07.09.2020',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `military_position_catalog`
--

INSERT INTO `military_position_catalog` (`id`, `position_name`, `rank_name`, `category`, `vos_code`, `military_specialty`, `tariff_grade`, `position_group`, `position_type`, `source_document`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Стрілець', 'солдат', 'рядовий склад', '100', 'Стрілецька спеціальність', NULL, 'Бойові посади', 'бойова', 'Наказ МОУ №317 від 07.09.2020', 1, '2026-05-01 20:21:39', NULL),
(2, 'Водій', 'солдат', 'рядовий склад', '790', 'Водійська спеціальність', NULL, 'Логістика', 'водійська', 'Наказ МОУ №317 від 07.09.2020', 1, '2026-05-01 20:21:39', NULL),
(3, 'Зв’язківець', 'солдат', 'рядовий склад', '600', 'Засоби зв’язку', NULL, 'Зв’язок', 'зв’язок', 'Наказ МОУ №317 від 07.09.2020', 1, '2026-05-01 20:21:39', NULL),
(4, 'Оператор БПЛА', 'солдат', 'рядовий склад', '216', 'Безпілотні системи', NULL, 'БПЛА', 'бпла', 'Наказ МОУ №317 від 07.09.2020', 1, '2026-05-01 20:21:39', NULL),
(5, 'Медик', 'солдат', 'рядовий склад', '878', 'Медична підготовка', NULL, 'Медицина', 'медична', 'Наказ МОУ №317 від 07.09.2020', 1, '2026-05-01 20:21:39', NULL);

-- --------------------------------------------------------

--
-- Структура таблиці `organizations`
--

CREATE TABLE `organizations` (
  `id` int NOT NULL,
  `organization_type` enum('recruiting_center','tcc','military_unit') COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `region` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `district` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `organizations`
--

INSERT INTO `organizations` (`id`, `organization_type`, `name`, `code`, `region`, `district`, `city`, `address`, `phone`, `email`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'recruiting_center', 'Рекрутинговий центр', 'RC-001', 'Київська область', NULL, 'Бориспіль', 'вул. Центральна, 1', '+380000000001', 'recruiting@example.com', NULL, 1, '2026-05-01 20:21:39', NULL),
(2, 'tcc', 'Бориспільський РТЦК та СП', 'TCC-001', 'Київська область', NULL, 'Бориспіль', 'вул. Київський Шлях, 1', '+380000000002', 'tcc@example.com', NULL, 1, '2026-05-01 20:21:39', NULL),
(3, 'military_unit', 'Військова частина А0001', 'A0001', 'Київська область', NULL, 'Бориспіль', 'вул. Військова, 1', '+380000000003', 'unit@example.com', NULL, 1, '2026-05-01 20:21:39', NULL);

-- --------------------------------------------------------

--
-- Структура таблиці `organization_requests`
--

CREATE TABLE `organization_requests` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `position_id` int NOT NULL,
  `organization_id` int NOT NULL,
  `screening_result_id` int DEFAULT NULL,
  `match_percent` decimal(5,2) DEFAULT '0.00',
  `matched_skills` json DEFAULT NULL,
  `missing_skills` json DEFAULT NULL,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `response_comment` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `responded_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Структура таблиці `organization_responsibles`
--

CREATE TABLE `organization_responsibles` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `user_id` int NOT NULL,
  `responsibility_type` enum('main_responsible','deputy','contact_person') COLLATE utf8mb4_unicode_ci DEFAULT 'main_responsible',
  `assigned_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `organization_responsibles`
--

INSERT INTO `organization_responsibles` (`id`, `organization_id`, `user_id`, `responsibility_type`, `assigned_at`) VALUES
(1, 1, 2, 'contact_person', '2026-05-02 06:29:41');

-- --------------------------------------------------------

--
-- Структура таблиці `positions`
--

CREATE TABLE `positions` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `catalog_position_id` int DEFAULT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `requirements` text COLLATE utf8mb4_unicode_ci,
  `priority` enum('low','medium','high') COLLATE utf8mb4_unicode_ci DEFAULT 'medium',
  `needed_count` int DEFAULT '1',
  `current_count` int DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `positions`
--

INSERT INTO `positions` (`id`, `organization_id`, `catalog_position_id`, `title`, `description`, `requirements`, `priority`, `needed_count`, `current_count`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 3, 1, 'Стрілець', 'Бойова посада у складі підрозділу', 'Фізична витривалість, стрілецька підготовка', 'high', 5, 0, 1, 1, '2026-05-01 20:21:39', NULL),
(2, 3, 2, 'Водій', 'Керування службовим транспортом', 'Категорія B або C, досвід водіння', 'high', 1, 0, 1, 1, '2026-05-01 20:21:39', '2026-05-02 08:09:34'),
(3, 3, 3, 'Зв’язківець', 'Робота із засобами зв’язку', 'Радіозв’язок, знання ПК, технічна освіта', 'medium', 2, 0, 1, 1, '2026-05-01 20:21:39', NULL),
(4, 3, 4, 'Оператор БПЛА', 'Робота з БПЛА та аеророзвідкою', 'Оператор БПЛА, знання ПК', 'high', 2, 0, 1, 1, '2026-05-01 20:21:39', NULL),
(5, 3, 5, 'Медик', 'Надання домедичної допомоги', 'Домедична допомога, стресостійкість', 'medium', 1, 0, 1, 1, '2026-05-01 20:21:39', NULL),
(6, 3, 2, 'Водій', NULL, NULL, 'medium', 4, 0, 1, 1, '2026-05-02 07:24:34', NULL);

-- --------------------------------------------------------

--
-- Структура таблиці `position_driver_categories`
--

CREATE TABLE `position_driver_categories` (
  `id` int NOT NULL,
  `position_id` int NOT NULL,
  `driver_category_id` int NOT NULL,
  `is_required` tinyint(1) DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Структура таблиці `position_skills`
--

CREATE TABLE `position_skills` (
  `id` int NOT NULL,
  `position_id` int NOT NULL,
  `skill_id` int NOT NULL,
  `importance` enum('required','preferred') COLLATE utf8mb4_unicode_ci DEFAULT 'required',
  `weight` int DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `position_skills`
--

INSERT INTO `position_skills` (`id`, `position_id`, `skill_id`, `importance`, `weight`) VALUES
(1, 1, 2, 'required', 3),
(2, 1, 3, 'preferred', 2),
(3, 1, 17, 'required', 3),
(7, 3, 13, 'required', 3),
(8, 3, 10, 'required', 2),
(9, 3, 4, 'preferred', 2),
(10, 4, 15, 'required', 3),
(11, 4, 16, 'preferred', 2),
(12, 4, 10, 'required', 2),
(13, 5, 12, 'required', 3),
(14, 5, 17, 'preferred', 1),
(15, 6, 16, 'required', 1),
(16, 6, 15, 'required', 1),
(17, 2, 7, 'required', 3),
(18, 2, 8, 'preferred', 2),
(19, 2, 9, 'preferred', 2);

-- --------------------------------------------------------

--
-- Структура таблиці `psychological_profiles`
--

CREATE TABLE `psychological_profiles` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `psychologist_id` int NOT NULL,
  `motivation_level` enum('low','medium','high') COLLATE utf8mb4_unicode_ci NOT NULL,
  `stress_resistance` enum('low','medium','high') COLLATE utf8mb4_unicode_ci NOT NULL,
  `discipline_level` enum('low','medium','high') COLLATE utf8mb4_unicode_ci DEFAULT 'medium',
  `team_work_level` enum('low','medium','high') COLLATE utf8mb4_unicode_ci DEFAULT 'medium',
  `expert_conclusion` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `assessed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `psychological_profiles`
--

INSERT INTO `psychological_profiles` (`id`, `recruit_id`, `psychologist_id`, `motivation_level`, `stress_resistance`, `discipline_level`, `team_work_level`, `expert_conclusion`, `assessed_at`) VALUES
(1, 2, 1, 'medium', 'medium', 'medium', 'medium', '234', '2026-05-02 06:09:06'),
(2, 1, 1, 'high', 'high', 'high', 'high', 'цц', '2026-05-02 08:36:56');

-- --------------------------------------------------------

--
-- Структура таблиці `recruits`
--

CREATE TABLE `recruits` (
  `id` int NOT NULL,
  `full_name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `birth_date` date DEFAULT NULL,
  `rnokpp` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `region` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `district` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `education` text COLLATE utf8mb4_unicode_ci,
  `specialty` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `work_experience` text COLLATE utf8mb4_unicode_ci,
  `military_experience` text COLLATE utf8mb4_unicode_ci,
  `desired_position` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `additional_info` text COLLATE utf8mb4_unicode_ci,
  `source_type` enum('recruiting_center','tcc','military_unit','phone','personal_visit','lobby_x','work_ua','robota_ua','olx_rabota','social_media','other') COLLATE utf8mb4_unicode_ci DEFAULT 'personal_visit',
  `created_by` int NOT NULL,
  `assigned_recruiter_id` int DEFAULT NULL,
  `created_organization_id` int NOT NULL,
  `profile_status` enum('new','in_progress','completed','archived') COLLATE utf8mb4_unicode_ci DEFAULT 'new',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `recruits`
--

INSERT INTO `recruits` (`id`, `full_name`, `birth_date`, `rnokpp`, `phone`, `email`, `region`, `district`, `city`, `address`, `education`, `specialty`, `work_experience`, `military_experience`, `desired_position`, `additional_info`, `source_type`, `created_by`, `assigned_recruiter_id`, `created_organization_id`, `profile_status`, `created_at`, `updated_at`) VALUES
(1, 'Іваненко Іван Іванович', '1998-05-15', '1234567890', '+380501111111', 'ivanenko@example.com', 'Київська область', NULL, 'Бориспіль', NULL, 'Середня спеціальна', 'Технік', 'Досвід ремонту техніки та водіння', 'Не проходив службу', 'Водій', NULL, 'personal_visit', 2, 2, 1, 'new', '2026-05-01 20:21:39', NULL),
(2, 'Іванов Олег Петрович ', '2000-01-13', '3294701234', '0994152594', 'andruschenko94@gmail.com', 'Київська область', 'Бориспільський район', 'М. БОРИСПІЛЬ', 'ВУЛ. НОВА-2', 'ВИЩА', 'ІТ', 'ВІДСУТНІЙ', 'СТРОКОВА СЛУЖБА ', 'БПЛА', 'ВІДСУТНЯ', 'personal_visit', 1, 2, 1, 'new', '2026-05-02 05:47:12', NULL);

-- --------------------------------------------------------

--
-- Структура таблиці `recruit_documents`
--

CREATE TABLE `recruit_documents` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `document_type` enum('passport','rnokpp','military_document','education_document','medical_document','recommendation_letter','other') COLLATE utf8mb4_unicode_ci DEFAULT 'other',
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `uploaded_by` int NOT NULL,
  `uploaded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `recruit_documents`
--

INSERT INTO `recruit_documents` (`id`, `recruit_id`, `document_type`, `file_name`, `file_path`, `uploaded_by`, `uploaded_at`) VALUES
(1, 2, 'rnokpp', '123231232323', 'C:\\OSPanel\\domains\\recruit_crm_system\\frontend', 1, '2026-05-02 06:06:31'),
(2, 1, 'education_document', '111', 'C:\\OSPanel\\domains\\recruit_crm_system\\frontend', 1, '2026-05-02 08:35:00');

-- --------------------------------------------------------

--
-- Структура таблиці `recruit_driver_categories`
--

CREATE TABLE `recruit_driver_categories` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `driver_category_id` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `recruit_driver_categories`
--

INSERT INTO `recruit_driver_categories` (`id`, `recruit_id`, `driver_category_id`) VALUES
(1, 1, 2),
(2, 1, 3),
(3, 2, 1),
(4, 2, 2),
(5, 2, 5);

-- --------------------------------------------------------

--
-- Структура таблиці `recruit_health`
--

CREATE TABLE `recruit_health` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `general_health_status` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `chronic_diseases` text COLLATE utf8mb4_unicode_ci,
  `injuries` text COLLATE utf8mb4_unicode_ci,
  `surgeries` text COLLATE utf8mb4_unicode_ci,
  `physical_limitations` text COLLATE utf8mb4_unicode_ci,
  `vision_status` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `hearing_status` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fitness_level` enum('low','medium','high') COLLATE utf8mb4_unicode_ci DEFAULT 'medium',
  `medical_notes` text COLLATE utf8mb4_unicode_ci,
  `created_by` int NOT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `recruit_health`
--

INSERT INTO `recruit_health` (`id`, `recruit_id`, `general_health_status`, `chronic_diseases`, `injuries`, `surgeries`, `physical_limitations`, `vision_status`, `hearing_status`, `fitness_level`, `medical_notes`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 2, 'Задовільний', 'відсутні', NULL, NULL, NULL, 'Нормальний', 'Нормальний', 'medium', NULL, 1, 1, '2026-05-02 06:08:43', NULL);

-- --------------------------------------------------------

--
-- Структура таблиці `recruit_notes`
--

CREATE TABLE `recruit_notes` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `user_id` int NOT NULL,
  `note_text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Структура таблиці `recruit_skills`
--

CREATE TABLE `recruit_skills` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `skill_id` int NOT NULL,
  `level` enum('basic','medium','advanced') COLLATE utf8mb4_unicode_ci DEFAULT 'medium',
  `comment` text COLLATE utf8mb4_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `recruit_skills`
--

INSERT INTO `recruit_skills` (`id`, `recruit_id`, `skill_id`, `level`, `comment`) VALUES
(1, 1, 4, 'medium', NULL),
(2, 1, 7, 'advanced', NULL),
(3, 1, 8, 'advanced', NULL),
(4, 1, 9, 'medium', NULL),
(5, 1, 10, 'medium', NULL),
(6, 1, 13, 'basic', NULL),
(7, 1, 17, 'medium', NULL),
(8, 2, 1, 'medium', NULL),
(9, 2, 7, 'medium', NULL),
(10, 2, 8, 'medium', NULL),
(11, 2, 9, 'basic', NULL),
(12, 2, 10, 'medium', NULL),
(13, 2, 11, 'medium', NULL),
(14, 2, 17, 'medium', NULL);

-- --------------------------------------------------------

--
-- Структура таблиці `screening_results`
--

CREATE TABLE `screening_results` (
  `id` int NOT NULL,
  `recruit_id` int NOT NULL,
  `position_id` int NOT NULL,
  `match_percent` decimal(5,2) DEFAULT '0.00',
  `required_matched_count` int DEFAULT '0',
  `required_total_count` int DEFAULT '0',
  `preferred_matched_count` int DEFAULT '0',
  `preferred_total_count` int DEFAULT '0',
  `matched_skills` json DEFAULT NULL,
  `missing_required_skills` json DEFAULT NULL,
  `missing_preferred_skills` json DEFAULT NULL,
  `recommendation` enum('high_match','medium_match','low_match','not_recommended') COLLATE utf8mb4_unicode_ci DEFAULT 'low_match',
  `created_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `screening_results`
--

INSERT INTO `screening_results` (`id`, `recruit_id`, `position_id`, `match_percent`, `required_matched_count`, `required_total_count`, `preferred_matched_count`, `preferred_total_count`, `matched_skills`, `missing_required_skills`, `missing_preferred_skills`, `recommendation`, `created_by`, `created_at`) VALUES
(1, 2, 1, '45.00', 1, 2, 0, 1, '[{\"name\": \"Фізична витривалість\", \"level\": \"medium\", \"weight\": 3, \"skill_id\": 17, \"importance\": \"required\"}]', '[{\"name\": \"Стрілецька підготовка\", \"weight\": 3, \"skill_id\": 2}]', '[{\"name\": \"Тактична підготовка\", \"weight\": 2, \"skill_id\": 3}]', 'low_match', 1, '2026-05-02 05:47:58'),
(2, 2, 2, '100.00', 1, 1, 2, 2, '[{\"name\": \"Водійський досвід\", \"level\": \"medium\", \"weight\": 3, \"skill_id\": 7, \"importance\": \"required\"}, {\"name\": \"Категорія B\", \"level\": \"medium\", \"weight\": 2, \"skill_id\": 8, \"importance\": \"preferred\"}, {\"name\": \"Категорія C\", \"level\": \"basic\", \"weight\": 2, \"skill_id\": 9, \"importance\": \"preferred\"}]', '[]', '[]', 'high_match', 1, '2026-05-02 05:47:58'),
(3, 2, 3, '39.00', 1, 2, 0, 1, '[{\"name\": \"Знання ПК\", \"level\": \"medium\", \"weight\": 2, \"skill_id\": 10, \"importance\": \"required\"}]', '[{\"name\": \"Радіозв’язок\", \"weight\": 3, \"skill_id\": 13}]', '[{\"name\": \"Технічна освіта\", \"weight\": 2, \"skill_id\": 4}]', 'not_recommended', 1, '2026-05-02 05:47:58'),
(4, 2, 4, '39.00', 1, 2, 0, 1, '[{\"name\": \"Знання ПК\", \"level\": \"medium\", \"weight\": 2, \"skill_id\": 10, \"importance\": \"required\"}]', '[{\"name\": \"Оператор БПЛА\", \"weight\": 3, \"skill_id\": 15}]', '[{\"name\": \"Аеророзвідка\", \"weight\": 2, \"skill_id\": 16}]', 'not_recommended', 1, '2026-05-02 05:47:58'),
(5, 2, 5, '40.00', 0, 1, 1, 1, '[{\"name\": \"Фізична витривалість\", \"level\": \"medium\", \"weight\": 1, \"skill_id\": 17, \"importance\": \"preferred\"}]', '[{\"name\": \"Домедична допомога\", \"weight\": 3, \"skill_id\": 12}]', '[]', 'low_match', 1, '2026-05-02 05:47:58');

-- --------------------------------------------------------

--
-- Структура таблиці `skills`
--

CREATE TABLE `skills` (
  `id` int NOT NULL,
  `category_id` int NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `skills`
--

INSERT INTO `skills` (`id`, `category_id`, `name`, `description`, `is_active`) VALUES
(1, 1, 'Військова служба', 'Наявність досвіду військової служби', 1),
(2, 1, 'Стрілецька підготовка', 'Базове володіння стрілецькою зброєю', 1),
(3, 1, 'Тактична підготовка', 'Знання базової тактики', 1),
(4, 2, 'Технічна освіта', 'Наявність технічної освіти', 1),
(5, 2, 'Ремонт техніки', 'Досвід ремонту техніки', 1),
(6, 2, 'Інженерія', 'Інженерні знання', 1),
(7, 3, 'Водійський досвід', 'Досвід керування транспортом', 1),
(8, 3, 'Категорія B', 'Водійське посвідчення категорії B', 1),
(9, 3, 'Категорія C', 'Водійське посвідчення категорії C', 1),
(10, 4, 'Знання ПК', 'Базова робота з комп’ютером', 1),
(11, 4, 'Офісні програми', 'Word, Excel, електронна пошта', 1),
(12, 5, 'Домедична допомога', 'Навички надання першої допомоги', 1),
(13, 6, 'Радіозв’язок', 'Робота із засобами радіозв’язку', 1),
(14, 6, 'Комунікація', 'Вміння ефективно спілкуватися', 1),
(15, 7, 'Оператор БПЛА', 'Навички керування БПЛА', 1),
(16, 7, 'Аеророзвідка', 'Базові навички аеророзвідки', 1),
(17, 8, 'Фізична витривалість', 'Добра фізична форма', 1);

-- --------------------------------------------------------

--
-- Структура таблиці `skill_categories`
--

CREATE TABLE `skill_categories` (
  `id` int NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `skill_categories`
--

INSERT INTO `skill_categories` (`id`, `name`, `description`, `is_active`) VALUES
(1, 'Військові навички', 'Навички, пов’язані з військовою службою', 1),
(2, 'Технічні навички', 'Технічна підготовка, ремонт, інженерія', 1),
(3, 'Водійські навички', 'Керування транспортом та досвід водіння', 1),
(4, 'Комп’ютерні навички', 'Робота з ПК та програмним забезпеченням', 1),
(5, 'Медичні навички', 'Домедична та медична підготовка', 1),
(6, 'Комунікаційні навички', 'Зв’язок, радіообмін, координація', 1),
(7, 'БПЛА', 'Навички роботи з безпілотними літальними апаратами', 1),
(8, 'Фізична підготовка', 'Фізична витривалість та готовність', 1);

-- --------------------------------------------------------

--
-- Структура таблиці `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `full_name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','front_office_recruiter','back_office_manager','psychologist','tcc_worker','military_unit_worker','organization_manager') COLLATE utf8mb4_unicode_ci NOT NULL,
  `organization_id` int DEFAULT NULL,
  `position_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп даних таблиці `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `role`, `organization_id`, `position_name`, `phone`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Адміністратор системи', 'admin@gmail.com', '$2b$10$gQVrXPpwIRHGXRm4U1m40ubLPlA0SFFknIuU1lP4MwRL5jKNaP1q.', 'admin', 1, 'Адміністратор', '+380000000010', 1, NULL, '2026-05-01 20:21:39', NULL),
(2, 'Рекрутер Центру', 'recruiter@example.com', '123', 'front_office_recruiter', 1, 'Рекрутер', '+380000000011', 1, NULL, '2026-05-01 20:21:39', NULL),
(3, 'Працівник ТЦК', 'tcc@example.com', '$2b$10$ilHDGJnvcOIMdxgugBFffOpteLTmp1ixLL7xcHLn6saBjaSL.6ChW', 'tcc_worker', 2, 'Працівник ТЦК', '+380000000012', 1, NULL, '2026-05-01 20:21:39', '2026-05-02 06:01:10'),
(4, 'Представник частини', 'unit@example.com', '$2b$10$96R3BSOJkqaKkJbHnVLwReoRt5f/kfnut1lILV/OX.fA4zS0iTAiS', 'military_unit_worker', 3, 'Представник військової частини', '+380000000013', 1, NULL, '2026-05-01 20:21:39', '2026-05-02 05:49:51'),
(5, 'Олег ІВАНОВ', 'ad1@gmail.com', '$2b$10$gQVrXPpwIRHGXRm4U1m40ubLPlA0SFFknIuU1lP4MwRL5jKNaP1q.', 'admin', 2, 'Рекрут', '+380994152594', 1, 5, '2026-05-02 05:11:12', NULL),
(6, 'admin@example.com', 'admin1@example.com', '$2b$10$4TTdEs4i4d0KkZmT8fop.eA5TfFvEZylz8lz738f7oH9wxgqvTdMe', 'admin', 1, 'Рекрут', NULL, 1, NULL, '2026-05-02 07:27:45', NULL);

--
-- Індекси збережених таблиць
--

--
-- Індекси таблиці `applications`
--
ALTER TABLE `applications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recruit_id` (`recruit_id`),
  ADD KEY `from_organization_id` (`from_organization_id`),
  ADD KEY `target_organization_id` (`target_organization_id`),
  ADD KEY `position_id` (`position_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `reviewed_by` (`reviewed_by`),
  ADD KEY `idx_applications_status` (`status`),
  ADD KEY `idx_applications_created_at` (`created_at`);

--
-- Індекси таблиці `application_transfers`
--
ALTER TABLE `application_transfers`
  ADD PRIMARY KEY (`id`),
  ADD KEY `application_id` (`application_id`),
  ADD KEY `from_organization_id` (`from_organization_id`),
  ADD KEY `to_organization_id` (`to_organization_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Індекси таблиці `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `organization_id` (`organization_id`);

--
-- Індекси таблиці `driver_categories`
--
ALTER TABLE `driver_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Індекси таблиці `interviews`
--
ALTER TABLE `interviews`
  ADD PRIMARY KEY (`id`),
  ADD KEY `application_id` (`application_id`),
  ADD KEY `interviewer_id` (`interviewer_id`);

--
-- Індекси таблиці `military_accounting_data`
--
ALTER TABLE `military_accounting_data`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recruit_id` (`recruit_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `updated_by` (`updated_by`);

--
-- Індекси таблиці `military_position_catalog`
--
ALTER TABLE `military_position_catalog`
  ADD PRIMARY KEY (`id`);

--
-- Індекси таблиці `organizations`
--
ALTER TABLE `organizations`
  ADD PRIMARY KEY (`id`);

--
-- Індекси таблиці `organization_requests`
--
ALTER TABLE `organization_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recruit_id` (`recruit_id`),
  ADD KEY `position_id` (`position_id`),
  ADD KEY `organization_id` (`organization_id`),
  ADD KEY `screening_result_id` (`screening_result_id`);

--
-- Індекси таблиці `organization_responsibles`
--
ALTER TABLE `organization_responsibles`
  ADD PRIMARY KEY (`id`),
  ADD KEY `organization_id` (`organization_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Індекси таблиці `positions`
--
ALTER TABLE `positions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `organization_id` (`organization_id`),
  ADD KEY `catalog_position_id` (`catalog_position_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_positions_title` (`title`),
  ADD KEY `idx_positions_priority` (`priority`),
  ADD KEY `idx_positions_active` (`is_active`);

--
-- Індекси таблиці `position_driver_categories`
--
ALTER TABLE `position_driver_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_position_driver_category` (`position_id`,`driver_category_id`),
  ADD KEY `driver_category_id` (`driver_category_id`);

--
-- Індекси таблиці `position_skills`
--
ALTER TABLE `position_skills`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_position_skill` (`position_id`,`skill_id`),
  ADD KEY `skill_id` (`skill_id`);

--
-- Індекси таблиці `psychological_profiles`
--
ALTER TABLE `psychological_profiles`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recruit_id` (`recruit_id`),
  ADD KEY `psychologist_id` (`psychologist_id`);

--
-- Індекси таблиці `recruits`
--
ALTER TABLE `recruits`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `assigned_recruiter_id` (`assigned_recruiter_id`),
  ADD KEY `created_organization_id` (`created_organization_id`),
  ADD KEY `idx_recruits_full_name` (`full_name`),
  ADD KEY `idx_recruits_phone` (`phone`),
  ADD KEY `idx_recruits_region` (`region`),
  ADD KEY `idx_recruits_city` (`city`),
  ADD KEY `idx_recruits_status` (`profile_status`),
  ADD KEY `idx_recruits_created_at` (`created_at`);

--
-- Індекси таблиці `recruit_documents`
--
ALTER TABLE `recruit_documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recruit_id` (`recruit_id`),
  ADD KEY `uploaded_by` (`uploaded_by`);

--
-- Індекси таблиці `recruit_driver_categories`
--
ALTER TABLE `recruit_driver_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_recruit_driver_category` (`recruit_id`,`driver_category_id`),
  ADD KEY `driver_category_id` (`driver_category_id`);

--
-- Індекси таблиці `recruit_health`
--
ALTER TABLE `recruit_health`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recruit_id` (`recruit_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `updated_by` (`updated_by`);

--
-- Індекси таблиці `recruit_notes`
--
ALTER TABLE `recruit_notes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recruit_id` (`recruit_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Індекси таблиці `recruit_skills`
--
ALTER TABLE `recruit_skills`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_recruit_skill` (`recruit_id`,`skill_id`),
  ADD KEY `skill_id` (`skill_id`);

--
-- Індекси таблиці `screening_results`
--
ALTER TABLE `screening_results`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_recruit_position_screening` (`recruit_id`,`position_id`),
  ADD KEY `position_id` (`position_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_screening_match` (`match_percent`),
  ADD KEY `idx_screening_recommendation` (`recommendation`);

--
-- Індекси таблиці `skills`
--
ALTER TABLE `skills`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_skill_name` (`name`),
  ADD KEY `category_id` (`category_id`);

--
-- Індекси таблиці `skill_categories`
--
ALTER TABLE `skill_categories`
  ADD PRIMARY KEY (`id`);

--
-- Індекси таблиці `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `organization_id` (`organization_id`),
  ADD KEY `created_by` (`created_by`);

--
-- AUTO_INCREMENT для збережених таблиць
--

--
-- AUTO_INCREMENT для таблиці `applications`
--
ALTER TABLE `applications`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT для таблиці `application_transfers`
--
ALTER TABLE `application_transfers`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT для таблиці `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT для таблиці `driver_categories`
--
ALTER TABLE `driver_categories`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT для таблиці `interviews`
--
ALTER TABLE `interviews`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT для таблиці `military_accounting_data`
--
ALTER TABLE `military_accounting_data`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT для таблиці `military_position_catalog`
--
ALTER TABLE `military_position_catalog`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT для таблиці `organizations`
--
ALTER TABLE `organizations`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT для таблиці `organization_requests`
--
ALTER TABLE `organization_requests`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT для таблиці `organization_responsibles`
--
ALTER TABLE `organization_responsibles`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT для таблиці `positions`
--
ALTER TABLE `positions`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT для таблиці `position_driver_categories`
--
ALTER TABLE `position_driver_categories`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT для таблиці `position_skills`
--
ALTER TABLE `position_skills`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT для таблиці `psychological_profiles`
--
ALTER TABLE `psychological_profiles`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT для таблиці `recruits`
--
ALTER TABLE `recruits`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT для таблиці `recruit_documents`
--
ALTER TABLE `recruit_documents`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT для таблиці `recruit_driver_categories`
--
ALTER TABLE `recruit_driver_categories`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT для таблиці `recruit_health`
--
ALTER TABLE `recruit_health`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT для таблиці `recruit_notes`
--
ALTER TABLE `recruit_notes`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT для таблиці `recruit_skills`
--
ALTER TABLE `recruit_skills`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT для таблиці `screening_results`
--
ALTER TABLE `screening_results`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT для таблиці `skills`
--
ALTER TABLE `skills`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT для таблиці `skill_categories`
--
ALTER TABLE `skill_categories`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT для таблиці `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Обмеження зовнішнього ключа збережених таблиць
--

--
-- Обмеження зовнішнього ключа таблиці `applications`
--
ALTER TABLE `applications`
  ADD CONSTRAINT `applications_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `applications_ibfk_2` FOREIGN KEY (`from_organization_id`) REFERENCES `organizations` (`id`),
  ADD CONSTRAINT `applications_ibfk_3` FOREIGN KEY (`target_organization_id`) REFERENCES `organizations` (`id`),
  ADD CONSTRAINT `applications_ibfk_4` FOREIGN KEY (`position_id`) REFERENCES `positions` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `applications_ibfk_5` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `applications_ibfk_6` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Обмеження зовнішнього ключа таблиці `application_transfers`
--
ALTER TABLE `application_transfers`
  ADD CONSTRAINT `application_transfers_ibfk_1` FOREIGN KEY (`application_id`) REFERENCES `applications` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `application_transfers_ibfk_2` FOREIGN KEY (`from_organization_id`) REFERENCES `organizations` (`id`),
  ADD CONSTRAINT `application_transfers_ibfk_3` FOREIGN KEY (`to_organization_id`) REFERENCES `organizations` (`id`),
  ADD CONSTRAINT `application_transfers_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD CONSTRAINT `audit_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `audit_logs_ibfk_2` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE SET NULL;

--
-- Обмеження зовнішнього ключа таблиці `interviews`
--
ALTER TABLE `interviews`
  ADD CONSTRAINT `interviews_ibfk_1` FOREIGN KEY (`application_id`) REFERENCES `applications` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `interviews_ibfk_2` FOREIGN KEY (`interviewer_id`) REFERENCES `users` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `military_accounting_data`
--
ALTER TABLE `military_accounting_data`
  ADD CONSTRAINT `military_accounting_data_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `military_accounting_data_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `military_accounting_data_ibfk_3` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Обмеження зовнішнього ключа таблиці `organization_requests`
--
ALTER TABLE `organization_requests`
  ADD CONSTRAINT `organization_requests_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `organization_requests_ibfk_2` FOREIGN KEY (`position_id`) REFERENCES `positions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `organization_requests_ibfk_3` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `organization_requests_ibfk_4` FOREIGN KEY (`screening_result_id`) REFERENCES `screening_results` (`id`) ON DELETE SET NULL;

--
-- Обмеження зовнішнього ключа таблиці `organization_responsibles`
--
ALTER TABLE `organization_responsibles`
  ADD CONSTRAINT `organization_responsibles_ibfk_1` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `organization_responsibles_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Обмеження зовнішнього ключа таблиці `positions`
--
ALTER TABLE `positions`
  ADD CONSTRAINT `positions_ibfk_1` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `positions_ibfk_2` FOREIGN KEY (`catalog_position_id`) REFERENCES `military_position_catalog` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `positions_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `position_driver_categories`
--
ALTER TABLE `position_driver_categories`
  ADD CONSTRAINT `position_driver_categories_ibfk_1` FOREIGN KEY (`position_id`) REFERENCES `positions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `position_driver_categories_ibfk_2` FOREIGN KEY (`driver_category_id`) REFERENCES `driver_categories` (`id`) ON DELETE CASCADE;

--
-- Обмеження зовнішнього ключа таблиці `position_skills`
--
ALTER TABLE `position_skills`
  ADD CONSTRAINT `position_skills_ibfk_1` FOREIGN KEY (`position_id`) REFERENCES `positions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `position_skills_ibfk_2` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE;

--
-- Обмеження зовнішнього ключа таблиці `psychological_profiles`
--
ALTER TABLE `psychological_profiles`
  ADD CONSTRAINT `psychological_profiles_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `psychological_profiles_ibfk_2` FOREIGN KEY (`psychologist_id`) REFERENCES `users` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `recruits`
--
ALTER TABLE `recruits`
  ADD CONSTRAINT `recruits_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `recruits_ibfk_2` FOREIGN KEY (`assigned_recruiter_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `recruits_ibfk_3` FOREIGN KEY (`created_organization_id`) REFERENCES `organizations` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `recruit_documents`
--
ALTER TABLE `recruit_documents`
  ADD CONSTRAINT `recruit_documents_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `recruit_documents_ibfk_2` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `recruit_driver_categories`
--
ALTER TABLE `recruit_driver_categories`
  ADD CONSTRAINT `recruit_driver_categories_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `recruit_driver_categories_ibfk_2` FOREIGN KEY (`driver_category_id`) REFERENCES `driver_categories` (`id`) ON DELETE CASCADE;

--
-- Обмеження зовнішнього ключа таблиці `recruit_health`
--
ALTER TABLE `recruit_health`
  ADD CONSTRAINT `recruit_health_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `recruit_health_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `recruit_health_ibfk_3` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Обмеження зовнішнього ключа таблиці `recruit_notes`
--
ALTER TABLE `recruit_notes`
  ADD CONSTRAINT `recruit_notes_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `recruit_notes_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `recruit_skills`
--
ALTER TABLE `recruit_skills`
  ADD CONSTRAINT `recruit_skills_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `recruit_skills_ibfk_2` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE;

--
-- Обмеження зовнішнього ключа таблиці `screening_results`
--
ALTER TABLE `screening_results`
  ADD CONSTRAINT `screening_results_ibfk_1` FOREIGN KEY (`recruit_id`) REFERENCES `recruits` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `screening_results_ibfk_2` FOREIGN KEY (`position_id`) REFERENCES `positions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `screening_results_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Обмеження зовнішнього ключа таблиці `skills`
--
ALTER TABLE `skills`
  ADD CONSTRAINT `skills_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `skill_categories` (`id`) ON DELETE CASCADE;

--
-- Обмеження зовнішнього ключа таблиці `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `users_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
