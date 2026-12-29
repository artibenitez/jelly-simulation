#!/usr/bin/env python3
"""usage: make_xcodeproj.py <AppDir> [INFOPLIST_KEY_x=value ...]
Writes <App>.xcodeproj using a file-system synchronized folder (Xcode 16+), so new source files are picked up by themselves."""
import sys, pathlib, hashlib, json, re
app = pathlib.Path(sys.argv[1]).resolve(); name = app.name
i = lambda k: hashlib.md5(f"{name}/{k}".encode()).hexdigest()[:24].upper()
q = json.dumps
def cfg(d): return "{ " + " ".join(f"{q(k)} = {q(str(v))};" for k, v in d.items()) + " }"
base = dict(SDKROOT="iphoneos", IPHONEOS_DEPLOYMENT_TARGET="26.0", SWIFT_VERSION="6.0", ENABLE_USER_SCRIPT_SANDBOXING="YES",
            CLANG_ENABLE_MODULES="YES", ALWAYS_SEARCH_USER_PATHS="NO")
tgt = dict(PRODUCT_NAME="$(TARGET_NAME)", PRODUCT_BUNDLE_IDENTIFIER=f"com.example.{name.lower()}", TARGETED_DEVICE_FAMILY="1,2",
           GENERATE_INFOPLIST_FILE="YES", CODE_SIGN_STYLE="Automatic", CURRENT_PROJECT_VERSION="1", MARKETING_VERSION="0.1",
           ENABLE_PREVIEWS="YES", LD_RUNPATH_SEARCH_PATHS="$(inherited) @executable_path/Frameworks",
           INFOPLIST_KEY_UIApplicationSceneManifest_Generation="YES", INFOPLIST_KEY_UILaunchScreen_Generation="YES",
           INFOPLIST_KEY_UIApplicationSupportsIndirectInputEvents="YES",
           INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone="UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight",
           INFOPLIST_KEY_UISupportedInterfaceOrientations_iPad="UIInterfaceOrientationPortrait UIInterfaceOrientationPortraitUpsideDown UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight")
if (app/name/"Assets.xcassets"/"AppIcon.appiconset").exists(): tgt["ASSETCATALOG_COMPILER_APPICON_NAME"] = "AppIcon"
if (app/name/"Assets.xcassets"/"AccentColor.colorset").exists(): tgt["ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME"] = "AccentColor"
tgt.update(re.match(r"([^=\[]+(?:\[[^\]]*\])?)=(.*)", a, re.S).groups() for a in sys.argv[2:])
dbg = dict(SWIFT_OPTIMIZATION_LEVEL="-Onone", SWIFT_ACTIVE_COMPILATION_CONDITIONS="DEBUG", ONLY_ACTIVE_ARCH="YES", DEBUG_INFORMATION_FORMAT="dwarf", ENABLE_TESTABILITY="YES")
rel = dict(SWIFT_COMPILATION_MODE="wholemodule", VALIDATE_PRODUCT="YES")
o = [("PRODUCT", f'{{ isa = PBXFileReference; explicitFileType = wrapper.application; includeInIndex = 0; path = {name}.app; sourceTree = BUILT_PRODUCTS_DIR; }}'),
 ("SRC", f'{{ isa = PBXFileSystemSynchronizedRootGroup; path = {name}; sourceTree = "<group>"; }}'),
 ("MAIN", f'{{ isa = PBXGroup; children = ({i("SRC")}, {i("PRODS")}, ); sourceTree = "<group>"; }}'),
 ("PRODS", f'{{ isa = PBXGroup; children = ({i("PRODUCT")}, ); name = Products; sourceTree = "<group>"; }}'),
 *[(k, f'{{ isa = PBX{k}BuildPhase; buildActionMask = 2147483647; files = (); runOnlyForDeploymentPostprocessing = 0; }}') for k in ("Sources","Frameworks","Resources")],
 ("TARGET", f'{{ isa = PBXNativeTarget; buildConfigurationList = {i("TL")}; buildPhases = ({i("Sources")}, {i("Frameworks")}, {i("Resources")}, ); buildRules = (); dependencies = (); fileSystemSynchronizedGroups = ({i("SRC")}, ); name = {name}; productName = {name}; productReference = {i("PRODUCT")}; productType = "com.apple.product-type.application"; }}'),
 ("PROJ", f'{{ isa = PBXProject; attributes = {{ BuildIndependentTargetsInParallel = 1; LastSwiftUpdateCheck = 2600; LastUpgradeCheck = 2600; }}; buildConfigurationList = {i("PL")}; developmentRegion = en; hasScannedForEncodings = 0; knownRegions = (en, Base, ); mainGroup = {i("MAIN")}; preferredProjectObjectVersion = 77; productRefGroup = {i("PRODS")}; projectDirPath = ""; projectRoot = ""; targets = ({i("TARGET")}, ); }}')]
for l, b in (("P", base), ("T", tgt)):
    for c, x in (("Debug", dbg), ("Release", rel)):
        o.append((l+c, f'{{ isa = XCBuildConfiguration; buildSettings = {cfg({**b, **(x if l=="P" else {})})}; name = {c}; }}'))
    o.append((l+"L", f'{{ isa = XCConfigurationList; buildConfigurations = ({i(l+"Debug")}, {i(l+"Release")}, ); defaultConfigurationIsVisible = 0; defaultConfigurationName = Release; }}'))
out = app/f"{name}.xcodeproj"; out.mkdir(exist_ok=True)
(out/"project.pbxproj").write_text("// !$*UTF8*$!\n{\n\tarchiveVersion = 1;\n\tclasses = {};\n\tobjectVersion = 77;\n\tobjects = {\n" +
  "".join(f"\t\t{i(k)} = {v};\n" for k, v in o) + f"\t}};\n\trootObject = {i('PROJ')};\n}}\n")
print("wrote", out)
