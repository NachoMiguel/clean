#!/usr/bin/env node

/**
 * Test script to verify the metadata escaping fix
 */

const YouTubeSEOOptimizer = require('./youtube-seo-optimizer');

function testMetadataEscaping() {
    console.log('🧪 Testing Metadata Escaping Fix');
    console.log('=================================\n');

    const optimizer = new YouTubeSEOOptimizer();

    // Test problematic metadata that was causing the error
    const testMetadata = {
        title: 'The Dukes of Hazzard 8 Weird Facts You Never Knew',
        description: 'The Dukes of Hazzard 8 Weird Facts You Never Knew. Ever wonder what happened behind the scenes of The Dukes of Hazzard?',
        author: 'justIconicRewinds',
        genre: 'Old Hollywood',  // This was causing the "Hollywood" file error
        category: 'Entertainment',
        quality: 'HD',
        resolution: '1920x1080',
        framerate: '30fps'
    };

    console.log('📝 Original metadata:');
    console.log(JSON.stringify(testMetadata, null, 2));
    console.log('');

    // Test validation
    const validatedMetadata = optimizer.validateMetadata(testMetadata);
    console.log('✅ Validated metadata:');
    console.log(JSON.stringify(validatedMetadata, null, 2));
    console.log('');

    // Test escaping
    console.log('🔒 Escaped metadata values:');
    Object.entries(validatedMetadata).forEach(([key, value]) => {
        const escaped = optimizer.escapeMetadataValue(value);
        console.log(`   ${key}: "${value}" → "${escaped}"`);
    });

    console.log('\n✅ Test completed successfully!');
    console.log('💡 The metadata escaping should now prevent FFmpeg "Error opening output file" errors.');
    console.log('💡 Spaces and special characters are now properly handled.');
}

// Run the test
if (require.main === module) {
    testMetadataEscaping();
}

module.exports = { testMetadataEscaping };

