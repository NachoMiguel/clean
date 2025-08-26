#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');

/**
 * Complete YouTube Workflow
 * 1. Clean all metadata (privacy)
 * 2. Add YouTube SEO optimization
 */

class YouTubeWorkflow {
  constructor() {
    this.supportedFormats = ['.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm'];
  }

  /**
   * Check if file exists and is a supported video format
   * @param {string} filePath
   * @returns {boolean}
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
   * Generate final output filename
   * @param {string} inputPath
   * @returns {string}
   */
  generateFinalOutputPath(inputPath) {
    const dir = path.dirname(inputPath);
    const name = path.basename(inputPath, path.extname(inputPath));
    const ext = path.extname(inputPath);
    return path.join(dir, `${name}_youtube_ready${ext}`);
  }

  /**
   * Run the complete YouTube workflow
   * @param {string} inputPath
   */
  async runWorkflow(inputPath) {
    try {
      console.log('🎬 YOUTUBE WORKFLOW - COMPLETE PROCESS');
      console.log('=======================================\n');

      if (!this.isValidVideoFile(inputPath)) {
        return;
      }

      const stats = await fs.stat(inputPath);
      const originalSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`📁 Input file: ${path.basename(inputPath)}`);
      console.log(`📏 Original size: ${originalSizeMB} MB`);
      console.log(`📍 Location: ${path.resolve(inputPath)}\n`);

      // STEP 1: Clean metadata
      console.log('🔄 STEP 1: CLEANING METADATA');
      console.log('='.repeat(40));

      const MediaMetadataCleaner = require('./index');
      const cleaner = new MediaMetadataCleaner();

      const cleanedPath = cleaner.generateOutputPath(inputPath);
      await cleaner.cleanMetadata(inputPath, cleanedPath);

      const cleanedStats = await fs.stat(cleanedPath);
      const cleanedSizeMB = (cleanedStats.size / (1024 * 1024)).toFixed(2);
      console.log(`✅ Cleaning complete. Size: ${cleanedSizeMB} MB\n`);

      // STEP 2: Add YouTube SEO optimization
      console.log('🚀 STEP 2: ADDING YOUTUBE SEO METADATA');
      console.log('='.repeat(40));

      const YouTubeSEOOptimizer = require('./youtube-seo-optimizer');
      const optimizer = new YouTubeSEOOptimizer();

      const finalPath = this.generateFinalOutputPath(inputPath);
      await optimizer.addYouTubeMetadata(cleanedPath, finalPath, {
        title: 'YouTube Optimized Video',
        description: 'Optimized for YouTube SEO and discoverability',
        author: 'Content Creator',
        keywords: 'youtube video content seo optimized',
        category: 'Education',
        quality: 'HD',
        resolution: '1920x1080',
        framerate: '30fps',
        copyright: 'All rights reserved',
        publisher: 'YouTubeChannel'
      });

      const finalStats = await fs.stat(finalPath);
      const finalSizeMB = (finalStats.size / (1024 * 1024)).toFixed(2);
      console.log(`✅ SEO optimization complete. Size: ${finalSizeMB} MB\n`);

      // STEP 3: Cleanup temporary files
      console.log('🧹 STEP 3: CLEANUP');
      console.log('='.repeat(40));

      try {
        await fs.remove(cleanedPath);
        console.log('✅ Removed temporary cleaned file');
      } catch (error) {
        console.log('⚠️  Could not remove temporary file (may be in use)');
      }

      // Final summary
      console.log('\n🎯 WORKFLOW COMPLETE!');
      console.log('='.repeat(40));
      console.log(`📁 Final output: ${path.basename(finalPath)}`);
      console.log(`📏 Original size: ${originalSizeMB} MB`);
      console.log(`📏 Final size: ${finalSizeMB} MB`);
      console.log(`📊 Size change: ${(finalSizeMB - originalSizeMB).toFixed(2)} MB`);
      console.log(`📍 Location: ${path.resolve(finalPath)}`);

      console.log('\n✅ Your video is now:');
      console.log('   🔒 Privacy cleaned (all metadata removed)');
      console.log('   🎯 SEO optimized for YouTube');
      console.log('   📈 Ready for upload with best ranking potential');

    } catch (error) {
      console.error('💥 Error during workflow:', error.message);
      process.exit(1);
    }
  }

  /**
   * Interactive prompt for custom metadata
   * @returns {Promise<Object>|null}
   */
  async promptForCustomMetadata() {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const question = (query) => new Promise((resolve) => rl.question(query, resolve));

    console.log('\n🎬 CUSTOM YOUTUBE METADATA');
    console.log('============================\n');

    const useCustom = await question('Use custom metadata? (y/n): ');
    if (useCustom.toLowerCase() !== 'y') {
      rl.close();
      return null;
    }

    console.log('\nPlease provide your custom metadata:\n');

    const metadata = {};
    metadata.title = await question('📝 Video Title: ') || 'YouTube Video';
    metadata.description = await question('📄 Description: ') || 'Optimized for YouTube SEO';
    metadata.author = await question('👤 Author: ') || 'Content Creator';
    metadata.keywords = await question('🏷️  Keywords (space-separated, no commas): ') || 'youtube video content seo';
    metadata.category = await question('📂 Category: ') || 'Education';
    metadata.quality = await question('🎥 Quality: ') || 'HD';
    metadata.copyright = await question('©️  Copyright: ') || 'All rights reserved';

    rl.close();
    return metadata;
  }
}

// CLI
function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('🎬 YouTube Workflow - Complete Process');
    console.log('=====================================');
    console.log('');
    console.log('This tool performs a complete YouTube optimization workflow:');
    console.log('1. 🧹 Clean all metadata (privacy)');
    console.log('2. 🎯 Add YouTube SEO optimization');
    console.log('3. 📁 Create final YouTube-ready file');
    console.log('');
    console.log('Usage: node youtube-workflow.js <video-file-path>');
    console.log('');
    console.log('Examples:');
    console.log('  node youtube-workflow.js video.mp4');
    console.log('  node youtube-workflow.js "C:\\\\Videos\\\\my video.mp4"');
    console.log('');
    console.log('Output: your_video_youtube_ready.mp4');
    console.log('');
    console.log('Supported formats: mp4, avi, mov, mkv, wmv, flv, webm');
    process.exit(0);
  }

  const inputPath = args[0];
  const workflow = new YouTubeWorkflow();
  workflow.runWorkflow(inputPath);
}

if (require.main === module) {
  main();
}

module.exports = YouTubeWorkflow;
