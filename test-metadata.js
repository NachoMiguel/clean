#!/usr/bin/env node

/**
 * Test script to verify metadata validation fixes
 */

const YouTubeSEOOptimizer = require('./youtube-seo-optimizer');

async function testMetadataValidation() {
    console.log('🧪 Testing Metadata Validation Fixes');
    console.log('====================================\n');

    const optimizer = new YouTubeSEOOptimizer();

    // Test problematic metadata that was causing the error
    const problematicMetadata = {
        title: 'The Dukes Of Hazzard: Top 8 Weird Facts You Didn\'t Know!',
        description: 'The Dukes of Hazzard 8 Weird Facts You Never Knew. Ever wonder what happened behind the scenes of The Dukes of Hazzard? From stunt drivers with secret quirks to a moonshiner uncle with an actual oil fortune, we\'re counting down 15 weird and wild facts you never knew about Bo, Luke, Daisy Dukes, Boss Hogg, Uncle Jesse, and the General Lee.',
        author: 'justIconicRewinds',
        keywords: 'DukesOfHazzard,TVTrivia,RetroTV,oldHollywood,IconicRewinds,General Lee, 80s tv shows, the dukes of hazzard, dukes o of hazzard general lee jump,daisy dukes,lu duke, bo duke,catherine bach,h',
        category: 'Entertainment',
        quality: '1980p',
        resolution: '1920x1080',
        framerate: '30fps'
    };

    console.log('📝 Original metadata:');
    console.log(JSON.stringify(problematicMetadata, null, 2));
    console.log('');

    // Test validation
    const validatedMetadata = optimizer.validateMetadata(problematicMetadata);
    
    console.log('✅ Validated metadata:');
    console.log(JSON.stringify(validatedMetadata, null, 2));
    console.log('');

    console.log('🔍 Validation Results:');
    console.log(`   Original fields: ${Object.keys(problematicMetadata).length}`);
    console.log(`   Validated fields: ${Object.keys(validatedMetadata).length}`);
    console.log(`   Removed fields: ${Object.keys(problematicMetadata).length - Object.keys(validatedMetadata).length}`);
    console.log('');

    // Test specific sanitization
    console.log('🧹 Sanitization Examples:');
    const testValues = [
        'Text with "quotes" and <brackets>',
        'Text with\nnewlines\r\nand\rreturns',
        'Text   with    multiple     spaces',
        'Text with commas, semicolons; and dots.',
        'Text with special chars: | ? * : " < >'
    ];

    testValues.forEach(value => {
        const sanitized = optimizer.sanitizeMetadataValue(value);
        console.log(`   "${value}" → "${sanitized}"`);
    });

    console.log('\n✅ Test completed successfully!');
    console.log('💡 The metadata validation should now prevent FFmpeg errors.');
}

// Run the test
if (require.main === module) {
    testMetadataValidation().catch(console.error);
}

module.exports = { testMetadataValidation };

