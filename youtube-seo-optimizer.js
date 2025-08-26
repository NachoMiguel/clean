#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const ffmpeg = require('fluent-ffmpeg');

/**
 * YouTube SEO Metadata Optimizer
 * Adds optimal metadata for YouTube ranking and discoverability
 */

class YouTubeSEOOptimizer {
  constructor() {
    this.supportedFormats = ['.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm'];
  }

  /**
   * Sanitize metadata value to prevent FFmpeg parsing errors
   * @param {string} value - Raw metadata value
   * @returns {string} - Sanitized metadata value
   */
  sanitizeMetadataValue(value) {
    if (!value || typeof value !== 'string') return '';
    return value
      // normalize unicode punctuation to ASCII
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/[–—]/g, '-') // en/em dashes -> hyphen
      // remove characters that commonly break shells/ffmpeg parsing
      .replace(/[<>:"|?*]/g, '')
      // kill newlines/tabs and collapse spaces
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Escape metadata value for FFmpeg command line
   * @param {string} value - Metadata value to escape
   * @returns {string} - Escaped metadata value
   */
  escapeMetadataValue(value) {
    if (!value || typeof value !== 'string') return '';
    const v = this.sanitizeMetadataValue(value);
    // ffmpeg -metadata value escaping rules:
    // backslash \, equals =, semicolon ;, hash # should be escaped
    return v.replace(/([\\=;#])/g, '\\$1');
  }

  /**
   * Wrap the value so ffmpeg treats it as a single token even if it has spaces
   * @param {string} value - already sanitized/escaped value
   * @returns {string} - value wrapped in quotes with embedded quotes escaped
   */
  wrapForFFmpeg(value) {
    const v = (value ?? '').toString().replace(/"/g, '\\"');
    return `"${v}"`;
  }

  /**
   * Validate metadata object before processing
   * @param {Object} metadata - Metadata object to validate
   * @returns {Object} - Validated and sanitized metadata
   */
  validateMetadata(metadata) {
    const validated = {};
    for (const [key, value] of Object.entries(metadata)) {
      if (value && typeof value === 'string') {
        const sanitized = this.sanitizeMetadataValue(value);
        if (sanitized.length > 0) {
          validated[key] = sanitized;
        }
      }
    }
    return validated;
  }

  /**
   * Check if file exists and is a supported video format
   * @param {string} filePath - Path to the video file
   * @returns {boolean} - True if file is valid
   */
  isValidVideoFile(filePath) {
    if (!fs.existsSync(filePath)) {
      console.error('❌ Error: File does not exist');
      return false;
    }

    const ext = path.extname(filePath).toLowerCase();
    if (!this.supportedFormats.includes(ext)) {
      console.error(`❌ Error: Unsupported file format. Supported formats: ${this.supportedFormats.join(', ')}`);
      return false;
    }

    return true;
  }

  /**
   * Generate output filename with "_youtube_optimized" suffix
   * @param {string} inputPath - Original file path
   * @returns {string} - Output file path
   */
  generateOutputPath(inputPath) {
    const dir = path.dirname(inputPath);
    const name = path.basename(inputPath, path.extname(inputPath));
    const ext = path.extname(inputPath);
    return path.join(dir, `${name}_youtube_optimized${ext}`);
  }

  /**
   * Create optimal YouTube metadata object
   * @param {Object} options - User-provided metadata options
   * @returns {Object} - Optimized metadata object
   */
  createYouTubeMetadata(options) {
    const now = new Date();
    const isoDate = now.toISOString();

    return {
      // Core YouTube metadata
      title: options.title || 'YouTube Video',
      description: options.description || 'Optimized for YouTube SEO',
      author: options.author || 'Content Creator',
      copyright: options.copyright || 'All rights reserved',

      // Technical metadata (YouTube likes these)
      creation_time: isoDate,
      date: now.toISOString().split('T')[0],
      encoder: 'YouTube Optimizer v1.0',
      software: 'YouTube SEO Tool',

      // SEO-friendly metadata
      comment: options.comment || 'Optimized for YouTube algorithm',
      language: options.language || 'eng',
      genre: options.genre || 'Educational',

      // QuickTime atoms
      'com.apple.quicktime.title': options.title || 'YouTube Video',
      'com.apple.quicktime.description': options.description || 'Optimized for YouTube SEO',
      'com.apple.quicktime.author': options.author || 'Content Creator',
      'com.apple.quicktime.copyright': options.copyright || 'All rights reserved',

      // Additional SEO metadata
      keywords: options.keywords || 'youtube, video, content, seo',
      subject: options.subject || 'YouTube',
      category: options.category || 'Education',

      // Quality indicators
      quality: options.quality || 'HD',
      resolution: options.resolution || '1920x1080',
      framerate: options.framerate || '30fps',

      // Creator information
      creator: options.author || 'Content Creator',
      publisher: options.publisher || 'YouTubeChannel',

      // Timestamps
      date_created: isoDate,
      date_modified: isoDate,

      // YouTube-prefixed fields
      'com.youtube.category': options.category || 'Education',
      'com.youtube.tags': options.keywords || 'youtube, video, content, seo',
      'com.youtube.description': options.description || 'Optimized for YouTube SEO',
      'com.youtube.title': options.title || 'YouTube Video'
    };
  }

  /**
   * Add YouTube-optimized metadata to video file
   * @param {string} inputPath - Path to input video file
   * @param {string} outputPath - Path for optimized output file
   * @param {Object} metadata - Metadata to add
   * @returns {Promise} - Promise that resolves when optimization is complete
   */
  async addYouTubeMetadata(inputPath, outputPath, metadata) {
    return new Promise((resolve, reject) => {
      console.log('🚀 Adding YouTube-optimized metadata...');

      // Validate and sanitize metadata before processing
      const validatedMetadata = this.validateMetadata(metadata);

      if (Object.keys(validatedMetadata).length === 0) {
        reject(new Error('No valid metadata provided after validation'));
        return;
      }

      console.log(`📝 Processing ${Object.keys(validatedMetadata).length} metadata fields...`);

      // Build FFmpeg command with metadata
      let command = ffmpeg(inputPath);

      // Add all metadata fields with proper escaping + hard quoting of values
      Object.entries(validatedMetadata).forEach(([key, value]) => {
        try {
          const escapedValue = this.escapeMetadataValue(value);
          if (escapedValue.length > 0) {
            // Pass as two args: ['-metadata', 'key="value with spaces"']
            command = command.outputOptions(['-metadata', `${key}=${this.wrapForFFmpeg(escapedValue)}`]);
          }
        } catch (error) {
          console.warn(`⚠️  Warning: Could not add metadata field "${key}": ${error.message}`);
        }
      });

      // Preserve video/audio and ensure metadata atoms/tags written
      command = command.outputOptions([
        '-map', '0:v',
        '-map', '0:a?',
        '-c:v', 'copy',
        '-c:a', 'copy',
        '-movflags', 'use_metadata_tags'
      ]);

      // IMPORTANT: do NOT quote the outputPath when using fluent-ffmpeg
      command
        .output(outputPath)
        .on('start', (commandLine) => {
          console.log('📝 Starting metadata optimization...');
          console.log(`🔧 FFmpeg command: ${commandLine}`);
        })
        .on('end', () => {
          console.log('✅ YouTube SEO optimization completed!');
          console.log(`📁 Output file: ${outputPath}`);
          resolve(outputPath);
        })
        .on('error', (err) => {
          console.error('❌ Error during optimization:', err.message);
          reject(err);
        })
        .run();
    });
  }

  /**
   * Interactive prompt for metadata with validation
   * @returns {Promise<Object>} - User-provided metadata
   */
  async promptForMetadata() {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const question = (query) => new Promise((resolve) => rl.question(query, resolve));

    console.log('\n🎬 YOUTUBE SEO METADATA OPTIMIZER');
    console.log('====================================\n');
    console.log('Please provide metadata for YouTube optimization:\n');

    const metadata = {};

    // Required fields
    metadata.title = await question('📝 Video Title (for SEO): ') || 'YouTube Video';
    metadata.description = await question('📄 Description (SEO keywords): ') || 'Optimized for YouTube SEO';
    metadata.author = await question('👤 Author/Creator Name: ') || 'Content Creator';

    // Optional fields
    metadata.keywords = await question('🏷️  Keywords (space-separated, no commas): ') || 'youtube video content seo';
    metadata.category = await question('📂 Category (Education, Entertainment, etc.): ') || 'Education';
    metadata.genre = await question('🎭 Genre (use camelCase, no spaces): ') || 'Educational';
    metadata.language = await question('🌐 Language (eng, spa, etc.): ') || 'eng';
    metadata.quality = await question('🎥 Quality (HD, 4K, etc.): ') || 'HD';
    metadata.resolution = await question('📐 Resolution (1920x1080, etc.): ') || '1920x1080';
    metadata.framerate = await question('🎬 Framerate (30fps, 60fps): ') || '30fps';
    metadata.copyright = await question('©️  Copyright: ') || 'All rights reserved';
    metadata.publisher = await question('🏢 Publisher/Channel: ') || 'YouTubeChannel';

    rl.close();
    return metadata;
  }

  /**
   * Main method to optimize video for YouTube
   * @param {string} inputPath - Path to input video file
   * @param {Object} customMetadata - Optional custom metadata
   */
  async optimizeForYouTube(inputPath, customMetadata = null) {
    try {
      console.log('🎬 YouTube SEO Metadata Optimizer');
      console.log('================================\n');

      // Validate input file
      if (!this.isValidVideoFile(inputPath)) {
        return;
      }

      // Get file info
      const stats = await fs.stat(inputPath);
      const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`📁 Input file: ${path.basename(inputPath)}`);
      console.log(`📏 File size: ${fileSizeMB} MB`);
      console.log(`📍 Location: ${path.resolve(inputPath)}\n`);

      // Get metadata (interactive or custom)
      let metadata;
      if (customMetadata) {
        metadata = this.createYouTubeMetadata(customMetadata);
        console.log('📝 Using provided metadata...');
      } else {
        metadata = this.createYouTubeMetadata(await this.promptForMetadata());
      }

      // Display metadata being added
      console.log('\n📋 METADATA BEING ADDED:');
      console.log('='.repeat(40));
      Object.entries(metadata).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });

      // Generate output path
      const outputPath = this.generateOutputPath(inputPath);

      // Check if output file already exists
      if (await fs.pathExists(outputPath)) {
        console.log('\n⚠️  Warning: Output file already exists. It will be overwritten.\n');
      }

      // Process the video
      await this.addYouTubeMetadata(inputPath, outputPath, metadata);

      // Show final stats
      const outputStats = await fs.stat(outputPath);
      const outputSizeMB = (outputStats.size / (1024 * 1024)).toFixed(2);
      console.log(`\n📊 Final Stats:`);
      console.log(`   Original size: ${fileSizeMB} MB`);
      console.log(`   Optimized size: ${outputSizeMB} MB`);
      console.log(`   Size difference: ${(outputSizeMB - fileSizeMB).toFixed(2)} MB`);

      console.log('\n🎯 YOUTUBE SEO OPTIMIZATION COMPLETE!');
      console.log('Your video is now optimized for YouTube ranking.');

    } catch (error) {
      console.error('💥 Fatal error:', error.message);
      process.exit(1);
    }
  }
}

// CLI Interface
function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('🎬 YouTube SEO Metadata Optimizer');
    console.log('================================');
    console.log('');
    console.log('Usage: node youtube-seo-optimizer.js <video-file-path>');
    console.log('');
    console.log('This tool adds YouTube-optimized metadata to your videos');
    console.log('for better SEO ranking and discoverability.');
    console.log('');
    console.log('Examples:');
    console.log('  node youtube-seo-optimizer.js video.mp4');
    console.log('  node youtube-seo-optimizer.js "C:\\\\Videos\\\\my video.mp4"');
    console.log('');
    console.log('Supported formats: mp4, avi, mov, mkv, wmv, flv, webm');
    console.log('');
    console.log('Note: This tool adds SEO-friendly metadata while preserving video quality.');
    process.exit(0);
  }

  const inputPath = args[0];
  const optimizer = new YouTubeSEOOptimizer();
  optimizer.optimizeForYouTube(inputPath);
}

// Run the application
if (require.main === module) {
  main();
}

module.exports = YouTubeSEOOptimizer;
