#!/bin/sh
# Writes JellyMarble.xcodeproj next to the sources. It runs on iPhone, iPad and, through Mac Catalyst, on the Mac.
cd "$(dirname "$0")/.." && mkdir -p .p/JellyMarble && rm -rf JellyMarble.xcodeproj && ln -sfn ../../JellyMarble .p/JellyMarble/JellyMarble
python3 tools/make_xcodeproj.py .p/JellyMarble INFOPLIST_FILE=Info.plist "INFOPLIST_KEY_CFBundleDisplayName=Jelly Marble" INFOPLIST_KEY_UIStatusBarHidden=YES INFOPLIST_KEY_UIRequiresFullScreen=NO INFOPLIST_KEY_LSApplicationCategoryType=public.app-category.entertainment \
 SUPPORTS_MACCATALYST=YES SUPPORTS_MAC_DESIGNED_FOR_IPHONE_IPAD=NO SUPPORTS_XR_DESIGNED_FOR_IPHONE_IPAD=NO DERIVE_MACCATALYST_PRODUCT_BUNDLE_IDENTIFIER=NO "CODE_SIGN_IDENTITY[sdk=macosx*]=-" SWIFT_VERSION=5.0 IPHONEOS_DEPLOYMENT_TARGET=18.0 "ARCHS[sdk=macosx*]=arm64" SWIFT_OPTIMIZATION_LEVEL=-O MTL_FAST_MATH=YES MARKETING_VERSION=1.0 PRODUCT_BUNDLE_IDENTIFIER=com.example.jellymarble
mv .p/JellyMarble/JellyMarble.xcodeproj . && rm -rf .p
