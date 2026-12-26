import fs from 'fs';import {execSync} from 'child_process';
const run=c=>execSync(c,{stdio:'inherit'});
fs.mkdirSync('www/vendor',{recursive:true});
fs.copyFileSync('node_modules/three/build/three.min.js','www/vendor/three.min.js');
if(!fs.existsSync('android'))run('npx cap add android');
run('npx cap sync android');
const main='android/app/src/main/',res=main+'res/';
const edit=(f,a,b)=>{const s=fs.readFileSync(f,'utf8');if(s.includes(b))return;if(!s.includes(a))throw Error(`${a} not found in ${f}`);fs.writeFileSync(f,s.replace(a,b))};
edit(main+'AndroidManifest.xml','android:name=".MainActivity"','android:name=".MainActivity"\n android:screenOrientation="sensorLandscape"');
fs.writeFileSync(main+'java/com/pebblewild/game/MainActivity.java',`package com.pebblewild.game;

import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
      @Override public void handleOnBackPressed() { moveTaskToBack(true); }
    });
  }
  @Override public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
    c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    c.hide(WindowInsetsCompat.Type.systemBars());
  }
}
`);
for(const f of fs.readdirSync('resources')){const m=f.match(/^([a-z]+dpi)_(.+)$/);if(m)fs.copyFileSync('resources/'+f,`${res}mipmap-${m[1]}/${m[2]}`)}
for(const d of fs.readdirSync(res))if(d.startsWith('drawable')&&fs.existsSync(res+d+'/splash.png'))fs.copyFileSync('resources/splash.png',res+d+'/splash.png');
fs.writeFileSync(res+'values/ic_launcher_background.xml','<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#2F7A35</color></resources>\n');
console.log('Android project ready');
