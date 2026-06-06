CREATE TABLE `addresses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`label` varchar(50) DEFAULT 'Home',
	`name` varchar(120) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`line1` text NOT NULL,
	`line2` text,
	`city` varchar(80) NOT NULL,
	`state` varchar(80) NOT NULL,
	`pincode` varchar(12) NOT NULL,
	`country` varchar(60) NOT NULL DEFAULT 'India',
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `addresses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `affiliateClicks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`linkId` int NOT NULL,
	`slug` varchar(120) NOT NULL,
	`ip` varchar(45),
	`userAgent` text,
	`referer` text,
	`country` varchar(60),
	`device` varchar(40),
	`campaign` varchar(120),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `affiliateClicks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `affiliateLinks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(120) NOT NULL,
	`title` varchar(255) NOT NULL,
	`targetUrl` text NOT NULL,
	`active` boolean NOT NULL DEFAULT true,
	`imageUrl` text,
	`description` text,
	`platform` varchar(60),
	`campaign` varchar(120),
	`medium` varchar(60),
	`source` varchar(60),
	`influencer` varchar(120),
	`appendUtm` boolean NOT NULL DEFAULT false,
	`utmParams` json DEFAULT ('{}'),
	`fallbackUrl` text,
	`clickCount` int NOT NULL DEFAULT 0,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `affiliateLinks_id` PRIMARY KEY(`id`),
	CONSTRAINT `affiliateLinks_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actorId` int,
	`actorName` varchar(120),
	`action` varchar(80) NOT NULL,
	`entityType` varchar(60) NOT NULL,
	`entityId` varchar(60),
	`before` json,
	`after` json,
	`ip` varchar(45),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cartItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cartId` int NOT NULL,
	`productId` int NOT NULL,
	`variantId` int,
	`quantity` int NOT NULL DEFAULT 1,
	`unitPrice` decimal(10,2) NOT NULL,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cartItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `carts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` varchar(64),
	`userId` int,
	`couponCode` varchar(40),
	`couponDiscount` decimal(10,2) DEFAULT '0',
	`status` enum('active','abandoned','converted') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `carts_id` PRIMARY KEY(`id`),
	CONSTRAINT `carts_sessionId_unique` UNIQUE(`sessionId`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(120) NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` text,
	`imageUrl` text,
	`parentId` int,
	`displayOrder` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `contactMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20),
	`subject` varchar(255),
	`message` text NOT NULL,
	`category` varchar(60),
	`orderId` int,
	`status` enum('new','read','replied','closed') NOT NULL DEFAULT 'new',
	`assignedTo` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `contactMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `couponRedemptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`couponId` int NOT NULL,
	`userId` int,
	`orderId` int,
	`discount` decimal(10,2) NOT NULL,
	`status` enum('applied','confirmed','reversed') NOT NULL DEFAULT 'applied',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `couponRedemptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `coupons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(40) NOT NULL,
	`description` text,
	`active` boolean NOT NULL DEFAULT true,
	`discountType` enum('percentage','fixed','free_shipping','buy_x_get_y','bundle','store_credit') NOT NULL,
	`discountValue` decimal(10,2) NOT NULL,
	`maxDiscountAmount` decimal(10,2),
	`minOrderAmount` decimal(10,2),
	`minItemCount` int,
	`scope` enum('cart','category','product','variant','shipping') NOT NULL DEFAULT 'cart',
	`scopeIds` json DEFAULT ('[]'),
	`usageLimitGlobal` int,
	`usageLimitPerUser` int DEFAULT 1,
	`usageCount` int NOT NULL DEFAULT 0,
	`stackable` boolean NOT NULL DEFAULT false,
	`priority` int NOT NULL DEFAULT 0,
	`applicability` enum('all','first_time','selected_users','user_group','campaign','email_subscribers') NOT NULL DEFAULT 'all',
	`targetUserIds` json DEFAULT ('[]'),
	`paymentMethods` json DEFAULT ('[]'),
	`startsAt` timestamp,
	`expiresAt` timestamp,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `coupons_id` PRIMARY KEY(`id`),
	CONSTRAINT `coupons_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `navLinks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`label` varchar(80) NOT NULL,
	`href` varchar(255) NOT NULL,
	`target` varchar(20) DEFAULT '_self',
	`placement` enum('header','footer','mobile') NOT NULL DEFAULT 'header',
	`displayOrder` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	`parentId` int,
	CONSTRAINT `navLinks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orderItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderId` int NOT NULL,
	`productId` int NOT NULL,
	`variantId` int,
	`title` varchar(255) NOT NULL,
	`variantLabel` varchar(120),
	`imageUrl` text,
	`quantity` int NOT NULL,
	`unitPrice` decimal(10,2) NOT NULL,
	`totalPrice` decimal(10,2) NOT NULL,
	CONSTRAINT `orderItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderNumber` varchar(20) NOT NULL,
	`userId` int,
	`guestEmail` varchar(320),
	`addressId` int,
	`addressSnapshot` json,
	`subtotal` decimal(10,2) NOT NULL,
	`discount` decimal(10,2) NOT NULL DEFAULT '0',
	`shipping` decimal(10,2) NOT NULL DEFAULT '0',
	`tax` decimal(10,2) NOT NULL DEFAULT '0',
	`total` decimal(10,2) NOT NULL,
	`couponCode` varchar(40),
	`status` enum('cart','pending_payment','paid','processing','packed','shipped','delivered','cancelled','refunded','closed') NOT NULL DEFAULT 'pending_payment',
	`notes` text,
	`trackingNumber` varchar(120),
	`trackingUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`paidAt` timestamp,
	`shippedAt` timestamp,
	`deliveredAt` timestamp,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_orderNumber_unique` UNIQUE(`orderNumber`)
);
--> statement-breakpoint
CREATE TABLE `pageViews` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`path` varchar(255) NOT NULL,
	`referrer` text,
	`device` varchar(40),
	`country` varchar(60),
	`sessionId` varchar(64),
	`userId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pageViews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(160) NOT NULL,
	`title` varchar(255) NOT NULL,
	`type` enum('landing','affiliate_collection','product_category','commerce','support','policy','blog','campaign') NOT NULL DEFAULT 'landing',
	`visibility` enum('public','hidden','draft','password_protected','scheduled','archived') NOT NULL DEFAULT 'draft',
	`password` varchar(120),
	`seoTitle` varchar(255),
	`seoDescription` text,
	`ogImage` text,
	`canonicalUrl` text,
	`noIndex` boolean NOT NULL DEFAULT false,
	`publishedAt` timestamp,
	`scheduledAt` timestamp,
	`archivedAt` timestamp,
	`categoryId` int,
	`maxProducts` int,
	`sortOrder` varchar(40) DEFAULT 'displayOrder',
	`createdBy` int,
	`updatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pages_id` PRIMARY KEY(`id`),
	CONSTRAINT `pages_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderId` int NOT NULL,
	`gateway` enum('razorpay','stripe','cod','manual') NOT NULL,
	`gatewayOrderId` varchar(120),
	`gatewayPaymentId` varchar(120),
	`status` enum('created','pending','paid','failed','refunded') NOT NULL DEFAULT 'created',
	`amount` decimal(10,2) NOT NULL,
	`currency` varchar(10) NOT NULL DEFAULT 'INR',
	`webhookPayload` json,
	`webhookHash` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `productVariants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` int NOT NULL,
	`label` varchar(120) NOT NULL,
	`attributes` json DEFAULT ('{}'),
	`price` decimal(10,2),
	`stock` int NOT NULL DEFAULT 0,
	`sku` varchar(80),
	`imageUrl` text,
	`active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `productVariants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(160) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`mode` enum('direct','affiliate') NOT NULL DEFAULT 'direct',
	`categoryId` int,
	`brand` varchar(120),
	`sku` varchar(80),
	`price` decimal(10,2),
	`compareAtPrice` decimal(10,2),
	`stock` int NOT NULL DEFAULT 0,
	`lowStockThreshold` int DEFAULT 5,
	`images` json DEFAULT ('[]'),
	`tags` json DEFAULT ('[]'),
	`affiliateLinkId` int,
	`affiliateUrl` text,
	`shippingClass` varchar(60),
	`status` enum('draft','active','inactive','out_of_stock','hidden','featured','campaign_only') NOT NULL DEFAULT 'draft',
	`isFeatured` boolean NOT NULL DEFAULT false,
	`metaTitle` varchar(255),
	`metaDescription` text,
	`displayOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`),
	CONSTRAINT `products_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `sections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pageId` int NOT NULL,
	`type` enum('hero_banner','product_grid','video_grid','affiliate_cards','faq','testimonials','contact_form','policy_block','announcement_bar','custom_html') NOT NULL,
	`title` varchar(255),
	`config` json DEFAULT ('{}'),
	`displayOrder` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	`audience` enum('all','logged_in','logged_out','admin') NOT NULL DEFAULT 'all',
	`startsAt` timestamp,
	`endsAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `siteSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(120) NOT NULL,
	`value` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`updatedBy` int,
	CONSTRAINT `siteSettings_id` PRIMARY KEY(`id`),
	CONSTRAINT `siteSettings_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','support') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);