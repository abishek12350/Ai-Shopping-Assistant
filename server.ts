/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// -----------------------------------------------------------------------------
// Mock Database
// -----------------------------------------------------------------------------

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  images: string[];
  category: string;
  brand: string;
  stock: number;
  specs: Record<string, string>;
  tags: string[];
  features?: string[];
  whyRecommend?: string;
}

const PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'AeroSync Active Smartwatch',
    description: 'Track your health, receive instant notifications, and monitor your fitness with a high-definition AMOLED display and a 7-day battery life.',
    price: 129.99,
    originalPrice: 159.99,
    rating: 4.7,
    reviewsCount: 142,
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&q=80'
    ],
    category: 'Electronics',
    brand: 'AeroSync',
    stock: 25,
    specs: {
      'Display': '1.43" AMOLED, Always-On',
      'Battery Life': 'Up to 7 days',
      'Water Resistance': '5ATM (50 meters)',
      'Connectivity': 'Bluetooth 5.2, GPS'
    },
    tags: ['smartwatch', 'fitness', 'wearable', 'tech', 'trending'],
    features: ['Heart rate & SpO2 monitor', '100+ workout modes', 'Sleep analysis', 'Bluetooth calling']
  },
  {
    id: 'prod_2',
    name: 'SonicWave Noise-Cancelling Headphones',
    description: 'Immerse yourself in pure audio bliss. Advanced active noise cancellation (ANC), memory foam earcups, and crystal-clear high fidelity sound.',
    price: 189.99,
    originalPrice: 249.99,
    rating: 4.8,
    reviewsCount: 389,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500&q=80'
    ],
    category: 'Electronics',
    brand: 'SonicWave',
    stock: 12,
    specs: {
      'Driver Size': '40mm Dynamic',
      'ANC Depth': 'Up to 38dB',
      'Playtime': '45 Hours (ANC off), 35 Hours (ANC on)',
      'Charging': 'USB-C Fast Charging (10 min = 5 hours)'
    },
    tags: ['headphones', 'audio', 'music', 'anc', 'wireless'],
    features: ['Hybrid Active Noise Cancelling', 'High-Res Audio certified', 'Transparency mode', 'Multipoint Bluetooth connection']
  },
  {
    id: 'prod_3',
    name: 'RunLight Elite Athletic Shoes',
    description: 'Super lightweight and breathable running shoes designed for maximum shock absorption and high-energy response during road runs.',
    price: 79.99,
    originalPrice: 99.99,
    rating: 4.5,
    reviewsCount: 88,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80',
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&q=80'
    ],
    category: 'Footwear',
    brand: 'RunLight',
    stock: 18,
    specs: {
      'Weight': '210g (Size 9)',
      'Drop': '8mm',
      'Midsole': 'Nitro-Response Foam',
      'Outsole': 'High-traction rubber'
    },
    tags: ['running', 'sneakers', 'sports', 'shoes', 'footwear'],
    features: ['Breathable engineered mesh', 'Cushioned ankle collar', 'Responsive carbon-plate support', 'Reflective details for night runs']
  },
  {
    id: 'prod_4',
    name: 'All-Weather Tech Windbreaker',
    description: 'An ultra-compactable, waterproof, and windproof shell jacket engineered to keep you bone dry and warm in harsh, unpredictable conditions.',
    price: 64.99,
    rating: 4.6,
    reviewsCount: 57,
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=500&q=80'
    ],
    category: 'Apparel',
    brand: 'OutVentures',
    stock: 30,
    specs: {
      'Material': '100% Recycled Polyester',
      'Waterproof Rating': '10,000mm hydrostatic head',
      'Weight': '180g (packable into pocket)',
      'Pockets': '2 zippered handwarmer pockets'
    },
    tags: ['apparel', 'jacket', 'windbreaker', 'waterproof', 'outdoor'],
    features: ['Fully taped seams', 'Adjustable storm hood', 'Underarm ventilation zippers', 'Elasticized cuffs and hem drawcord']
  },
  {
    id: 'prod_5',
    name: 'TactilePro Mechanical Keyboard',
    description: 'A minimalist 75% layout mechanical keyboard featuring hot-swappable tactile brown switches, solid aluminum frame, and beautiful white backlighting.',
    price: 110.00,
    originalPrice: 125.00,
    rating: 4.9,
    reviewsCount: 215,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=500&q=80'
    ],
    category: 'Electronics',
    brand: 'TactilePro',
    stock: 15,
    specs: {
      'Layout': '75% TKL (84 Keys)',
      'Switches': 'Tactile Brown (Hot-Swappable)',
      'Keycaps': 'PBT Double-shot',
      'Connectivity': 'USB-C Wired, Bluetooth 5.1'
    },
    tags: ['keyboard', 'mechanical', 'developer', 'office', 'setup'],
    features: ['Hot-swappable PCB support', 'Aluminum alloy frame', 'Noise dampening silicone pads', 'Mac & Windows compatibility']
  },
  {
    id: 'prod_6',
    name: 'HydroSip Double-Wall Bottle',
    description: 'Keeps beverages ice cold for up to 24 hours or steaming hot for 12 hours. Crafted from BPA-free pro-grade stainless steel with a leakproof lid.',
    price: 34.99,
    rating: 4.4,
    reviewsCount: 94,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80'
    ],
    category: 'Home & Kitchen',
    brand: 'HydroSip',
    stock: 45,
    specs: {
      'Capacity': '32 oz (946ml)',
      'Material': '18/8 Pro-Grade Stainless Steel',
      'Coating': 'Powder-coat, sweat-free',
      'BPA Status': '100% BPA-Free and Phthalate-Free'
    },
    tags: ['water bottle', 'bottle', 'fitness', 'kitchen', 'travel'],
    features: ['TempShield vacuum insulation', 'Leakproof straw lid', 'Fits in standard cup holders', 'No flavor transfer']
  },
  {
    id: 'prod_7',
    name: 'Precision Burr Coffee Grinder',
    description: 'Grind beans with absolute precision. Features 40 premium grind settings suitable from fine espresso to coarse French Press.',
    price: 95.00,
    originalPrice: 119.00,
    rating: 4.7,
    reviewsCount: 167,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80'
    ],
    category: 'Home & Kitchen',
    brand: 'BaristaCraft',
    stock: 8,
    specs: {
      'Burr Type': '40mm Stainless Steel Conical',
      'Settings': '40 macro steps',
      'Capacity': '250g Bean Hopper',
      'Power': '150W high-torque motor'
    },
    tags: ['coffee', 'grinder', 'kitchen', 'home', 'premium'],
    features: ['Conical burrs for optimal flavor', 'Speed-optimized grinding', 'Anti-static container', 'Heavy-duty safety lock']
  },
  {
    id: 'prod_8',
    name: 'AuraSpa Ceramic Oil Diffuser',
    description: 'Transform your room into a relaxing spa. Made with hand-crafted ceramic, silent ultrasonic misting, and soft ambient LED lighting.',
    price: 42.00,
    rating: 4.5,
    reviewsCount: 112,
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80'
    ],
    category: 'Home & Kitchen',
    brand: 'AuraSpa',
    stock: 22,
    specs: {
      'Water Tank': '120ml capacity',
      'Run Time': '3 hours continuous, 6 hours intermittent',
      'Coverage': 'Up to 250 sq ft',
      'Safety': 'Auto-shutoff when water runs out'
    },
    tags: ['diffuser', 'home', 'wellness', 'spa', 'decor'],
    features: ['Handcrafted matte ceramic cover', 'Whisper-quiet ultrasonic misting', 'Warm ambient light band', 'Timer interval modes']
  },
  {
    id: 'prod_9',
    name: 'ViewMax Mini Portable Projector',
    description: 'Pocket-sized projector with 1080p support, built-in Android Smart TV OS, autofocus, and premium audio. Create a home theater anywhere.',
    price: 249.99,
    originalPrice: 299.99,
    rating: 4.6,
    reviewsCount: 74,
    image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=500&q=80'
    ],
    category: 'Electronics',
    brand: 'ViewMax',
    stock: 6,
    specs: {
      'Brightness': '300 ANSI Lumens',
      'Resolution': 'Native 1280x720, Supports 1080p',
      'Screen Size': '30" to 120" diagonal',
      'Connectivity': 'HDMI, USB, Wi-Fi 5, Bluetooth'
    },
    tags: ['projector', 'movie', 'home theater', 'portable', 'tech'],
    features: ['Android TV built-in', 'Rechargeable battery (2.5 hours)', 'Horizontal & vertical keystone correction', 'Harman Kardon dual speakers']
  },
  {
    id: 'prod_10',
    name: 'Heritage Merino Wool Sweater',
    description: 'Premium, sustainably sourced 100% Merino wool sweater. Highly breathable, itch-free comfort, and classic tailored crewneck styling.',
    price: 85.00,
    rating: 4.8,
    reviewsCount: 103,
    image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500&q=80',
    images: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500&q=80'
    ],
    category: 'Apparel',
    brand: 'Heritage',
    stock: 14,
    specs: {
      'Material': '100% Extrafine Merino Wool',
      'Weave': 'Fine 12-gauge knit',
      'Fit': 'Modern Tailored',
      'Care': 'Hand wash or dry clean'
    },
    tags: ['apparel', 'sweater', 'wool', 'clothing', 'winter'],
    features: ['Natural temperature regulation', 'Odor-resistant fibers', 'Ultra-soft itch-free texture', 'Ribbed collar, cuffs, and hem']
  },
  {
    id: 'prod_11',
    name: 'NexusPad Pro 11" Tablet',
    description: 'Ultra-thin, lightweight tablet with a stunning 11-inch 2K display. Perfect for productivity, drawing, and entertainment on the go.',
    price: 499.00,
    originalPrice: 599.00,
    rating: 4.8,
    reviewsCount: 412,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&q=80'],
    category: 'Electronics',
    brand: 'Nexus',
    stock: 40,
    specs: { 'Display': '11" 2K OLED', 'Storage': '256GB NVMe', 'Battery': '8000mAh' },
    tags: ['tablet', 'ipad', 'android', 'electronics'],
    features: ['Stylus included', 'Quad speakers', 'Face unlock']
  },
  {
    id: 'prod_12',
    name: 'Oxford Classic Formal Shoes',
    description: 'Handcrafted premium leather oxfords for the modern professional. Built for all-day comfort with a cushioned insole.',
    price: 145.00,
    originalPrice: 180.00,
    rating: 4.5,
    reviewsCount: 89,
    image: 'https://images.unsplash.com/photo-1449505278894-297fdb3edbc1?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1449505278894-297fdb3edbc1?w=500&q=80'],
    category: 'Footwear',
    brand: 'Prestige',
    stock: 22,
    specs: { 'Material': 'Full-grain Leather', 'Sole': 'Rubber', 'Lining': 'Breathable mesh' },
    tags: ['shoes', 'formal', 'leather', 'men'],
    features: ['Slip-resistant sole', 'Memory foam insole']
  },
  {
    id: 'prod_13',
    name: 'SmartHome WiFi Air Fryer',
    description: 'Cook healthier meals with 90% less oil. Control and monitor your cooking from anywhere using our smartphone app.',
    price: 129.99,
    rating: 4.7,
    reviewsCount: 304,
    image: 'https://images.unsplash.com/photo-1585565804112-f201f68c48b4?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1585565804112-f201f68c48b4?w=500&q=80'],
    category: 'Home & Kitchen',
    brand: 'SmartHome',
    stock: 15,
    specs: { 'Capacity': '5.8 Quart', 'Power': '1700W', 'Connectivity': 'WiFi 2.4GHz' },
    tags: ['kitchen', 'air fryer', 'smart home', 'cooking'],
    features: ['App control', 'Voice assistant compatible', 'Dishwasher safe basket']
  },
  {
    id: 'prod_14',
    name: 'Urban Denim Jacket',
    description: 'Classic trucker style denim jacket with a modern tailored fit. Made from 100% organic cotton for sustainable fashion.',
    price: 89.00,
    originalPrice: 120.00,
    rating: 4.6,
    reviewsCount: 156,
    image: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=500&q=80'],
    category: 'Apparel',
    brand: 'UrbanWear',
    stock: 35,
    specs: { 'Material': '100% Organic Cotton Denim', 'Fit': 'Slim Fit', 'Care': 'Machine Wash Cold' },
    tags: ['apparel', 'jacket', 'denim', 'clothing', 'fashion'],
    features: ['Adjustable waist tabs', 'Button-flap chest pockets']
  },
  {
    id: 'prod_15',
    name: 'GamerX RGB Mechanical Mouse',
    description: 'Ultra-lightweight gaming mouse with a 26K DPI optical sensor and customizable RGB lighting for the ultimate setup.',
    price: 59.99,
    rating: 4.9,
    reviewsCount: 520,
    image: 'https://images.unsplash.com/photo-1527814050087-379381547969?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1527814050087-379381547969?w=500&q=80'],
    category: 'Electronics',
    brand: 'GamerX',
    stock: 50,
    specs: { 'Sensor': '26K DPI Optical', 'Weight': '60g', 'Buttons': '6 Programmable' },
    tags: ['mouse', 'gaming', 'rgb', 'pc'],
    features: ['Ultra-lightweight shell', 'PTFE feet', 'Customizable RGB']
  },
  {
    id: 'prod_16',
    name: 'Zenith Canvas Sneakers',
    description: 'Timeless canvas low-tops perfect for casual everyday wear. Features a durable rubber toe cap and vulcanized sole.',
    price: 45.00,
    rating: 4.3,
    reviewsCount: 210,
    image: 'https://images.unsplash.com/photo-1463100099107-aa0980c362e6?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1463100099107-aa0980c362e6?w=500&q=80'],
    category: 'Footwear',
    brand: 'Zenith',
    stock: 60,
    specs: { 'Upper': '100% Cotton Canvas', 'Sole': 'Vulcanized Rubber', 'Closure': 'Lace-up' },
    tags: ['sneakers', 'casual', 'shoes', 'canvas'],
    features: ['Cushioned footbed', 'Breathable lining']
  },
  {
    id: 'prod_17',
    name: 'UltraVision 4K Smart TV - 55"',
    description: 'Experience stunning 4K Ultra HD resolution with vibrant colors, deep blacks, and built-in streaming apps for endless entertainment.',
    price: 499.99,
    originalPrice: 599.99,
    rating: 4.7,
    reviewsCount: 842,
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&q=80'],
    category: 'Electronics',
    brand: 'UltraVision',
    stock: 12,
    specs: { 'Display': '55" 4K UHD LED', 'Refresh Rate': '60Hz', 'Smart OS': 'VisionOS' },
    tags: ['tv', 'television', 'smart tv', '4k', 'electronics'],
    features: ['HDR10 Support', 'Voice Remote', '3 HDMI Ports']
  },
  {
    id: 'prod_18',
    name: 'EcoHome Non-Stick Cookware Set',
    description: 'A complete 10-piece non-stick cookware set made with eco-friendly ceramic coating. PTFE and PFOA free for healthy cooking.',
    price: 129.50,
    rating: 4.8,
    reviewsCount: 315,
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&q=80'],
    category: 'Home & Kitchen',
    brand: 'EcoHome',
    stock: 25,
    specs: { 'Material': 'Aluminum with Ceramic Coating', 'Pieces': '10', 'Oven Safe': 'Up to 400°F' },
    tags: ['kitchen', 'cooking', 'pans', 'pots', 'cookware'],
    features: ['Even heat distribution', 'Dishwasher safe', 'Non-toxic coating']
  },
  {
    id: 'prod_19',
    name: 'Lumina Ring Light Pro',
    description: 'Professional 18-inch LED ring light with adjustable color temperature and brightness. Perfect for vlogging, streaming, and photography.',
    price: 89.99,
    originalPrice: 109.99,
    rating: 4.6,
    reviewsCount: 420,
    image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=500&q=80'],
    category: 'Electronics',
    brand: 'Lumina',
    stock: 40,
    specs: { 'Size': '18 Inch', 'Color Temp': '3200K - 5600K', 'Power': '55W' },
    tags: ['ring light', 'photography', 'vlogging', 'streaming', 'lighting'],
    features: ['Includes tripod stand', 'Phone holder', 'Wireless remote control']
  },
  {
    id: 'prod_20',
    name: 'Velocity Running Shorts',
    description: 'Lightweight, moisture-wicking running shorts with built-in compression liner and a secure zippered pocket for your phone.',
    price: 35.00,
    rating: 4.5,
    reviewsCount: 178,
    image: 'https://images.unsplash.com/photo-1562886877-f86a7dc00c6a?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1562886877-f86a7dc00c6a?w=500&q=80'],
    category: 'Apparel',
    brand: 'RunLight',
    stock: 55,
    specs: { 'Material': 'Polyester Blend', 'Fit': 'Athletic', 'Inseam': '5 Inch' },
    tags: ['apparel', 'shorts', 'running', 'fitness', 'clothing'],
    features: ['Quick-dry fabric', 'Reflective logo', 'Inner phone pocket']
  },
  {
    id: 'prod_21',
    name: 'ProGrip Yoga Mat',
    description: 'Premium eco-friendly TPE yoga mat with alignment lines and a non-slip textured surface for perfect stability during any pose.',
    price: 42.99,
    rating: 4.9,
    reviewsCount: 512,
    image: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=500&q=80'],
    category: 'Home & Kitchen',
    brand: 'Zenith',
    stock: 30,
    specs: { 'Material': 'TPE', 'Thickness': '6mm', 'Dimensions': '72" x 24"' },
    tags: ['yoga', 'fitness', 'mat', 'workout', 'home gym'],
    features: ['Alignment markers', 'Includes carry strap', 'Odorless and recyclable']
  },
  {
    id: 'prod_22',
    name: 'ApexBook Pro 14" Laptop',
    description: 'Ultra-thin powerhouse laptop with a blazing fast processor, stunning OLED display, and all-day battery life for professionals on the go.',
    price: 1299.00,
    originalPrice: 1499.00,
    rating: 4.9,
    reviewsCount: 678,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80'],
    category: 'Electronics',
    brand: 'ApexBook',
    stock: 18,
    specs: { 'Processor': 'Intel Core i9-13th Gen', 'RAM': '32GB LPDDR5', 'Storage': '1TB NVMe SSD', 'Display': '14" 2.8K OLED 120Hz' },
    tags: ['laptop', 'computer', 'professional', 'work', 'tech'],
    features: ['Thunderbolt 4 ports', 'MIL-SPEC durability', 'Backlit keyboard', '22-hour battery life']
  },
  {
    id: 'prod_23',
    name: 'FitPulse Wireless Earbuds',
    description: 'Sport-focused true wireless earbuds with secure ear hooks, IPX7 waterproofing, and 32-hour total playtime. Perfect for intense workouts.',
    price: 69.99,
    originalPrice: 89.99,
    rating: 4.6,
    reviewsCount: 923,
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80'],
    category: 'Electronics',
    brand: 'FitPulse',
    stock: 80,
    specs: { 'Battery': '8hr + 24hr case', 'Waterproof': 'IPX7', 'Drivers': '10mm Dynamic', 'Latency': '<50ms' },
    tags: ['earbuds', 'wireless', 'sport', 'gym', 'audio'],
    features: ['Secure sport fit', 'Auto ear-detect', 'Touch controls', 'Quick charge (10min = 2hr)']
  },
  {
    id: 'prod_24',
    name: 'StrapCo Premium Leather Watch Band',
    description: 'Handstitched genuine Italian leather watch strap with a butterfly deployant clasp. Fits most 20mm/22mm watches.',
    price: 29.99,
    rating: 4.7,
    reviewsCount: 341,
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500&q=80'],
    category: 'Apparel',
    brand: 'StrapCo',
    stock: 120,
    specs: { 'Material': 'Full-grain Italian Leather', 'Width': '20mm / 22mm', 'Clasp': 'Butterfly Deployant', 'Color': 'Dark Brown' },
    tags: ['watch band', 'watch', 'leather', 'accessories', 'fashion'],
    features: ['Quick-release pins', 'Soft suede lining', 'Stitched edges']
  },
  {
    id: 'prod_25',
    name: 'NovaCam 4K Action Camera',
    description: 'Capture every adventure in stunning 4K@60fps. Built-in image stabilization, voice control, and a wide-angle lens for immersive footage.',
    price: 199.00,
    originalPrice: 249.00,
    rating: 4.8,
    reviewsCount: 1102,
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80'],
    category: 'Electronics',
    brand: 'NovaCam',
    stock: 35,
    specs: { 'Video': '4K@60fps, 2.7K@120fps', 'Stabilization': '3-axis HyperSmooth', 'Battery': '1720mAh', 'Waterproof': '33ft (no case)' },
    tags: ['camera', 'action camera', 'gopro', 'adventure', 'sports'],
    features: ['Voice control', 'Live streaming', 'HDR video', 'Slow-motion 240fps @1080p']
  },
  {
    id: 'prod_26',
    name: 'ChefPro 8" Chef Knife',
    description: 'German high-carbon stainless steel chef knife with a full tang, ergonomic pakkawood handle, and razor-sharp factory edge.',
    price: 74.99,
    originalPrice: 95.00,
    rating: 4.9,
    reviewsCount: 762,
    image: 'https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=500&q=80'],
    category: 'Home & Kitchen',
    brand: 'ChefPro',
    stock: 42,
    specs: { 'Blade': 'High-Carbon German Stainless Steel', 'Handle': 'Ergonomic Pakkawood', 'Length': '8 Inch', 'Hardness': '58 HRC' },
    tags: ['knife', 'kitchen', 'cooking', 'chef', 'cutlery'],
    features: ['Full bolster for balance', 'Triple-riveted handle', 'Hand-honed edge', 'Dishwasher safe']
  },
  {
    id: 'prod_27',
    name: 'AquaBoost SPF50 Sunscreen Lotion',
    description: 'Lightweight, water-resistant broad-spectrum SPF50 sunscreen. Non-greasy formula with hyaluronic acid for deep skin hydration.',
    price: 18.99,
    rating: 4.5,
    reviewsCount: 2450,
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80'],
    category: 'Home & Kitchen',
    brand: 'AquaBoost',
    stock: 200,
    specs: { 'SPF': '50 PA++++', 'Volume': '150ml', 'Skin Type': 'All Skin Types', 'Water Resistance': '80 minutes' },
    tags: ['sunscreen', 'skincare', 'beauty', 'health', 'spf'],
    features: ['Fragrance-free', 'Reef-safe', 'Non-comedogenic', 'Hyaluronic acid infused']
  },
  {
    id: 'prod_28',
    name: 'PixelFrame Digital Photo Frame',
    description: 'A premium 10.1" IPS digital photo frame with WiFi. Upload and share photos from anywhere using the companion app.',
    price: 119.99,
    rating: 4.6,
    reviewsCount: 487,
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&q=80'],
    category: 'Electronics',
    brand: 'PixelFrame',
    stock: 28,
    specs: { 'Display': '10.1" 1280x800 IPS', 'Storage': '16GB Internal', 'Connectivity': 'WiFi 2.4/5GHz', 'Power': 'USB-C' },
    tags: ['digital frame', 'photo frame', 'gift', 'home decor', 'electronics'],
    features: ['App control', 'Slideshow & video support', 'Auto brightness', 'Motion-sensor sleep mode']
  }
];


interface User {
  id: string;
  email: string;
  name: string;
}

const USERS: User[] = [
  { id: 'user_1', email: 'abishekbabum2006@gmail.com', name: 'Abishek Babu' }
];

interface CartItem {
  product: Product;
  quantity: number;
}

const CARTS: Record<string, CartItem[]> = {
  'user_1': []
};

interface Order {
  id: string;
  items: CartItem[];
  total: number;
  date: string;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
  paymentMethod: string;
  trackingId?: string;
}

const ORDERS: Record<string, Order[]> = {
  'user_1': [
    {
      id: 'ORD_10029',
      items: [
        { product: PRODUCTS[5], quantity: 1 } // HydroSip double-wall bottle
      ],
      total: 34.99,
      date: '2026-06-20',
      status: 'Delivered',
      paymentMethod: 'Credit Card (•••• 4242)',
      trackingId: 'TRK94827103'
    }
  ]
};

// -----------------------------------------------------------------------------
// Auth Router / APIs
// -----------------------------------------------------------------------------

app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: 'Email and Name are required' });
  }

  // Check if exists
  const exists = USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'User with this email already exists' });
  }

  const newUser: User = {
    id: 'user_' + Math.random().toString(36).substring(2, 9),
    email: email.toLowerCase(),
    name
  };

  USERS.push(newUser);
  CARTS[newUser.id] = [];
  ORDERS[newUser.id] = [];

  res.json({
    user: newUser,
    token: 'mock_jwt_token_for_' + newUser.id
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    // For ease of previewing, let's auto-create any email entered or mock auth
    const newUser: User = {
      id: 'user_' + Math.random().toString(36).substring(2, 9),
      email: email.toLowerCase(),
      name: email.split('@')[0]
    };
    USERS.push(newUser);
    CARTS[newUser.id] = [];
    ORDERS[newUser.id] = [];
    return res.json({
      user: newUser,
      token: 'mock_jwt_token_for_' + newUser.id
    });
  }

  res.json({
    user,
    token: 'mock_jwt_token_for_' + user.id
  });
});

// -----------------------------------------------------------------------------
// Products APIs
// -----------------------------------------------------------------------------

app.get('/api/products', (req, res) => {
  res.json(PRODUCTS);
});

app.get('/api/products/search', (req, res) => {
  const query = (req.query.query as string || '').toLowerCase();
  const category = (req.query.category as string || '').toLowerCase();
  const brand = (req.query.brand as string || '').toLowerCase();
  const minPrice = parseFloat(req.query.minPrice as string) || 0;
  const maxPrice = parseFloat(req.query.maxPrice as string) || Infinity;
  const sortBy = req.query.sortBy as string || 'relevance';

  let filtered = PRODUCTS.filter((p) => {
    const matchesQuery = !query || 
      p.name.toLowerCase().includes(query) || 
      p.description.toLowerCase().includes(query) || 
      p.tags.some((t) => t.toLowerCase().includes(query));
      
    const matchesCategory = !category || p.category.toLowerCase() === category;
    const matchesBrand = !brand || p.brand.toLowerCase() === brand;
    const matchesPrice = p.price >= minPrice && p.price <= maxPrice;

    return matchesQuery && matchesCategory && matchesBrand && matchesPrice;
  });

  // Sorting
  if (sortBy === 'price_asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price_desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  res.json(filtered);
});

app.get('/api/products/:id', (req, res) => {
  const p = PRODUCTS.find((item) => item.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  res.json(p);
});

app.get('/api/recommendations/:userId', (req, res) => {
  // Let's return some high-rating recommended products
  const recs = PRODUCTS.filter((p) => p.rating >= 4.6).slice(0, 4);
  res.json(recs);
});

// -----------------------------------------------------------------------------
// Cart APIs
// -----------------------------------------------------------------------------

app.get('/api/cart/:userId', (req, res) => {
  const userId = req.params.userId;
  const cart = CARTS[userId] || [];
  res.json(cart);
});

app.post('/api/cart/add', (req, res) => {
  const { user_id, product_id, quantity } = req.body;
  if (!user_id || !product_id) {
    return res.status(400).json({ error: 'user_id and product_id are required' });
  }

  const p = PRODUCTS.find((item) => item.id === product_id);
  if (!p) return res.status(404).json({ error: 'Product not found' });

  if (!CARTS[user_id]) {
    CARTS[user_id] = [];
  }

  const existingIndex = CARTS[user_id].findIndex((item) => item.product.id === product_id);
  const qty = quantity || 1;

  if (existingIndex > -1) {
    CARTS[user_id][existingIndex].quantity += qty;
  } else {
    CARTS[user_id].push({ product: p, quantity: qty });
  }

  res.json({ success: true, cart: CARTS[user_id] });
});

// -----------------------------------------------------------------------------
// Orders APIs
// -----------------------------------------------------------------------------

app.get('/api/orders/:userId', (req, res) => {
  const userId = req.params.userId;
  const orders = ORDERS[userId] || [];
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const { user_id, items, total, paymentMethod } = req.body;
  if (!user_id || !items || items.length === 0) {
    return res.status(400).json({ error: 'user_id and items are required' });
  }

  if (!ORDERS[user_id]) {
    ORDERS[user_id] = [];
  }

  const newOrder: Order = {
    id: 'ORD_' + Math.floor(10000 + Math.random() * 90000),
    items,
    total,
    date: new Date().toISOString().split('T')[0],
    status: 'Pending',
    paymentMethod: paymentMethod || 'Credit Card (•••• 1111)',
    trackingId: 'TRK' + Math.floor(10000000 + Math.random() * 90000000)
  };

  ORDERS[user_id].push(newOrder);
  CARTS[user_id] = []; // Clear server cart

  res.json({ success: true, order: newOrder });
});

// -----------------------------------------------------------------------------
// Gemini Agent Chat API (Streaming)
// -----------------------------------------------------------------------------

app.post('/api/chat', async (req, res) => {
  const { session_id, user_id, message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Transfer-Encoding', 'chunked');

  // If Gemini API Key is missing, use a smart local fallback that actually searches products
  if (!process.env.GEMINI_API_KEY) {
    res.write(JSON.stringify({ type: 'thinking', text: 'Searching product catalog...', status: 'Running local search' }) + '\n');

    const msgLower = message.toLowerCase();

    // Detect price intent
    const underMatch = msgLower.match(/under\s*\$?(\d+)/);
    const overMatch  = msgLower.match(/over\s*\$?(\d+)/);
    const maxPrice = underMatch ? parseFloat(underMatch[1]) : Infinity;
    const minPrice = overMatch  ? parseFloat(overMatch[1])  : 0;

    // Category keywords
    const categoryMap: Record<string, string> = {
      'electronic': 'Electronics', 'gadget': 'Electronics', 'tech': 'Electronics',
      'shoe': 'Footwear', 'shoes': 'Footwear', 'sneaker': 'Footwear', 'footwear': 'Footwear', 'run': 'Footwear',
      'apparel': 'Apparel', 'cloth': 'Apparel', 'wear': 'Apparel', 'jacket': 'Apparel', 'sweater': 'Apparel',
      'kitchen': 'Home & Kitchen', 'home': 'Home & Kitchen', 'coffee': 'Home & Kitchen',
    };
    let detectedCategory = '';
    for (const [kw, cat] of Object.entries(categoryMap)) {
      if (msgLower.includes(kw)) { detectedCategory = cat; break; }
    }

    // Search products by name/description/tags/category
    const keywords = msgLower.replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(w => w.length > 2);
    let matched = PRODUCTS.filter(p => {
      const matchesPrice = p.price >= minPrice && p.price <= maxPrice;
      const matchesCategory = !detectedCategory || p.category === detectedCategory;
      const searchable = (p.name + ' ' + p.description + ' ' + p.tags.join(' ')).toLowerCase();
      const matchesKeyword = keywords.length === 0 || keywords.some(kw => searchable.includes(kw));
      return matchesPrice && matchesCategory && matchesKeyword;
    });

    // Fallback: if nothing matched, return top-rated
    if (matched.length === 0) {
      matched = PRODUCTS.filter(p => p.rating >= 4.6).slice(0, 3);
    }

    const top3 = matched.slice(0, 3);

    // Build a contextual reply
    let replyText = '';
    if (top3.length > 0) {
      const names = top3.map(p => `**${p.name}** ($${p.price})`).join(', ');
      if (detectedCategory) {
        replyText = `Here are the top **${detectedCategory}** products I found for you: ${names}. Let me know if you'd like more details, want to filter by price, or add any to your cart!`;
      } else if (underMatch || overMatch) {
        replyText = `Found ${top3.length} product(s) in your budget: ${names}. Want me to sort by rating or narrow it down further?`;
      } else {
        replyText = `Here's what I found matching your request: ${names}. I can help you compare these, check specs, or add one to your cart — just ask!`;
      }
    } else {
      replyText = `I couldn't find an exact match for "${message}", but here are some of our most popular picks. Try browsing by category using the filters on the left!`;
    }

    res.write(JSON.stringify({ type: 'chunk', text: replyText }) + '\n');
    if (top3.length > 0) {
      res.write(JSON.stringify({ type: 'products', data: top3.map(p => ({ ...p, whyRecommend: `Matches: "${message}"` })) }) + '\n');
    }
    res.write(JSON.stringify({ type: 'quickReplies', data: ['Show me under $100', 'Top rated items', 'Browse Electronics', 'Add to Cart'] }) + '\n');
    res.end();
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    // We can define the system prompt instructing the model about its role and available products
    const systemPrompt = `
      You are the Agentic AI Shopping Assistant, an expert, friendly e-commerce consultant embedded in a premium retail platform.
      Your goal is to help shoppers discover products, answer technical questions, compare items, filter by budget, check specifications, and assist with adding items to their cart.

      CURRENT SESSION CONTEXT:
      - Current User ID: ${user_id}
      - Current Session ID: ${session_id}

      PRODUCT CATALOGUE DATABASE:
      ${JSON.stringify(PRODUCTS, null, 2)}

      RULES:
      1. Always keep your response focused and conversational. Do not output raw JSON, tables, or complex markups in text. Explain options in structured bullet points.
      2. If you recommend or speak about specific products from the catalog, you MUST mention their exact name and reference their exact ID (e.g. "AeroSync Active Smartwatch [prod_1]").
      3. Use the provided tools (search_products, get_product_details, add_to_cart) to search or act on behalf of the customer.
      4. When the user asks for recommendations, try to recommend 1-3 highly relevant items from the catalog.
      5. The backend parses your tool calls and will stream the matching product cards inline in the chat bubble! So focus your text on *why* these items fit their requirements.
      6. Support and suggest user chips / quick replies at the end of your message to guide them. E.g. ["Show cheaper options", "Compare these", "Add to Cart"].
    `;

    // Declaring tools
    const searchProductsTool: FunctionDeclaration = {
      name: 'search_products',
      description: 'Search for products in the catalog by text query, category, price limits, or brand.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          query: { type: Type.STRING, description: 'Text search term (e.g. sneakers, watch, headphones)' },
          category: { type: Type.STRING, description: 'Product category (Electronics, Footwear, Apparel, Home & Kitchen)' },
          min_price: { type: Type.NUMBER, description: 'Minimum price limit' },
          max_price: { type: Type.NUMBER, description: 'Maximum price limit' },
          brand: { type: Type.STRING, description: 'Brand name' }
        }
      }
    };

    const getProductDetailsTool: FunctionDeclaration = {
      name: 'get_product_details',
      description: 'Retrieve all specifications, images, and features for a single product by its unique product ID.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'The product ID (e.g., prod_1, prod_2)' }
        },
        required: ['id']
      }
    };

    const getRecommendationsTool: FunctionDeclaration = {
      name: 'get_personalized_recommendations',
      description: 'Get tailored product recommendations for the current logged-in user.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          user_id: { type: Type.STRING, description: 'The current user ID' }
        },
        required: ['user_id']
      }
    };

    const addToCartTool: FunctionDeclaration = {
      name: 'add_item_to_cart',
      description: 'Add a product to the user\'s active shopping cart.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          product_id: { type: Type.STRING, description: 'The ID of the product to add' },
          quantity: { type: Type.NUMBER, description: 'Number of units (default: 1)' }
        },
        required: ['product_id']
      }
    };

    // First Turn: Call Gemini API
    res.write(JSON.stringify({ type: 'thinking', text: 'Analysing your shopping request...', status: 'Thinking' }) + '\n');

    const result = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: message,
      config: {
        systemInstruction: systemPrompt,
        tools: [{ functionDeclarations: [searchProductsTool, getProductDetailsTool, getRecommendationsTool, addToCartTool] }],
      }
    });

    const functionCalls = result.functionCalls;
    const previousContent = result.candidates?.[0]?.content;

    let finalContents: any[] = [message];
    let recommendedProducts: Product[] = [];

    // If there is a tool invocation
    if (functionCalls && functionCalls.length > 0) {
      const toolCall = functionCalls[0];
      const toolName = toolCall.name;
      const args = toolCall.args as any;

      res.write(JSON.stringify({
        type: 'thinking',
        text: `⚙️ Running shopping agent tool: ${toolName}(${JSON.stringify(args)})\n`,
        status: toolName === 'search_products' ? 'Searching products...' : 'Accessing stock...'
      }) + '\n');

      let toolResult: any = {};

      if (toolName === 'search_products') {
        const query = (args.query || '').toLowerCase();
        const category = (args.category || '').toLowerCase();
        const brand = (args.brand || '').toLowerCase();
        const minPrice = args.min_price || 0;
        const maxPrice = args.max_price || Infinity;

        const filtered = PRODUCTS.filter((p) => {
          const matchesQuery = !query || 
            p.name.toLowerCase().includes(query) || 
            p.description.toLowerCase().includes(query) || 
            p.tags.some((t) => t.toLowerCase().includes(query));
          const matchesCategory = !category || p.category.toLowerCase() === category;
          const matchesBrand = !brand || p.brand.toLowerCase() === brand;
          const matchesPrice = p.price >= minPrice && p.price <= maxPrice;
          return matchesQuery && matchesCategory && matchesBrand && matchesPrice;
        });

        toolResult = { products_found: filtered.map(p => ({ id: p.id, name: p.name, price: p.price, stock: p.stock })) };
        recommendedProducts = filtered.slice(0, 3);

      } else if (toolName === 'get_product_details') {
        const prod = PRODUCTS.find(p => p.id === args.id);
        toolResult = prod ? { product: prod } : { error: 'Product not found' };
        if (prod) recommendedProducts.push(prod);

      } else if (toolName === 'get_personalized_recommendations') {
        const recs = PRODUCTS.filter(p => p.rating >= 4.6).slice(0, 3);
        toolResult = { recommended_items: recs.map(p => ({ id: p.id, name: p.name, price: p.price })) };
        recommendedProducts = recs;

      } else if (toolName === 'add_item_to_cart') {
        const prod = PRODUCTS.find(p => p.id === args.product_id);
        if (prod) {
          // Add locally in backend
          if (!CARTS[user_id]) CARTS[user_id] = [];
          const qty = args.quantity || 1;
          const exist = CARTS[user_id].find(it => it.product.id === args.product_id);
          if (exist) exist.quantity += qty;
          else CARTS[user_id].push({ product: prod, quantity: qty });

          toolResult = { success: true, message: `Added ${qty} of ${prod.name} to cart. Ask user to check their cart.` };
          recommendedProducts.push(prod);
        } else {
          toolResult = { error: 'Product not found' };
        }
      }

      // Append tool calling interaction context so Gemini can generate the text response
      const toolResponsePart = {
        functionResponse: {
          name: toolName,
          response: toolResult,
        }
      };

      // Call Gemini again to format text response with the tool response as ground truth
      const followUpResponse = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          { role: 'user', parts: [{ text: message }] },
          previousContent!,
          { role: 'user', parts: [toolResponsePart] }
        ],
        config: {
          systemInstruction: systemPrompt,
        }
      });

      // Stream the textual response
      const textResponse = followUpResponse.text || "Here is what I found:";
      res.write(JSON.stringify({ type: 'chunk', text: textResponse }) + '\n');

      // If we found products, stream them inline so the client renders interactive product cards
      if (recommendedProducts.length > 0) {
        // Tag products with "whyRecommend" if needed
        const productsWithMeta = recommendedProducts.map(p => {
          if (toolName === 'search_products') {
            return { ...p, whyRecommend: `Fits your search: "${args.query || args.category || 'criteria'}"` };
          }
          if (toolName === 'get_personalized_recommendations') {
            return { ...p, whyRecommend: 'Personalized based on your active high-rated preferences' };
          }
          if (toolName === 'add_item_to_cart') {
            return { ...p, whyRecommend: 'Successfully added to your active shopping cart!' };
          }
          return p;
        });

        res.write(JSON.stringify({ type: 'products', data: productsWithMeta }) + '\n');
      }

    } else {
      // Normal direct response (no tool was called, or direct conversation)
      const directText = result.text || '';
      res.write(JSON.stringify({ type: 'chunk', text: directText }) + '\n');
    }

    // Always append dynamic shopping chips at the end of every message
    let chips = ['Show trending gadgets', 'Find summer shoes under $80', 'Gifts for developers'];
    if (message.toLowerCase().includes('shoe') || message.toLowerCase().includes('run')) {
      chips = ['In red color', 'Compare with AeroSync Watch', 'View active cart'];
    } else if (message.toLowerCase().includes('watch') || message.toLowerCase().includes('smartwatch')) {
      chips = ['Show specs', 'Compare with viewmax projector', 'Add to Cart'];
    } else if (message.toLowerCase().includes('coffee') || message.toLowerCase().includes('grinder')) {
      chips = ['Is it BPA free?', 'Show details', 'Explore Home & Kitchen'];
    } else if (recommendedProducts.length > 0) {
      chips = ['Compare these items', 'Filter under $100', 'Clear this chat'];
    }
    res.write(JSON.stringify({ type: 'quickReplies', data: chips }) + '\n');

  } catch (err: any) {
    console.error('Error in Server Gemini generation:', err);
    res.write(JSON.stringify({ type: 'chunk', text: `Failed to invoke Gemini agent: ${err.message || err}` }) + '\n');
  }

  res.end();
});

// -----------------------------------------------------------------------------
// Vite Middleware & Static Serving Setup
// -----------------------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
