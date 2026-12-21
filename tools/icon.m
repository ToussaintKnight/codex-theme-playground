#import <AppKit/AppKit.h>
static NSColor *rgb(int h){
 return [NSColor colorWithSRGBRed:((h>>16)&255)/255. green:((h>>8)&255)/255. blue:(h&255)/255. alpha:1.0];
}
int main(int argc,char**argv){@autoreleasepool{
 [NSApplication sharedApplication];
 for(int n=16;n<=512;n*=2)if(n!=64)for(int scale=1;scale<=2;scale++){
  int size=n*scale;
  NSBitmapImageRep *b=[[NSBitmapImageRep alloc]initWithBitmapDataPlanes:NULL pixelsWide:size pixelsHigh:size bitsPerSample:8 samplesPerPixel:4 hasAlpha:YES isPlanar:NO colorSpaceName:NSCalibratedRGBColorSpace bytesPerRow:0 bitsPerPixel:0];
  NSGraphicsContext.currentContext=[NSGraphicsContext graphicsContextWithBitmapImageRep:b];
  NSAffineTransform *m=[NSAffineTransform transform];[m scaleBy:size/512.];[m concat];
  NSBezierPath *tile=[NSBezierPath bezierPathWithRoundedRect:NSMakeRect(41,41,430,430) xRadius:100 yRadius:100];
  [[[NSGradient alloc]initWithStartingColor:rgb(0x414735) endingColor:rgb(0x151810)] drawInBezierPath:tile angle:-65];
  [rgb(0x535946) setStroke];tile.lineWidth=3;[tile stroke];
  int c[]={0x94bab7,0xbba5de,0xd0de99};
  for(int i=0;i<3;i++){
   [NSGraphicsContext saveGraphicsState];NSAffineTransform *t=[NSAffineTransform transform];
   [t translateXBy:183 yBy:178];[t rotateByDegrees:-74+i*34];[t concat];
   NSBezierPath *p=[NSBezierPath bezierPathWithRoundedRect:NSMakeRect(-52,-52,104,274) xRadius:29 yRadius:29];[rgb(c[i]) setFill];[p fill];
   [rgb(0x202418) setStroke];p.lineWidth=8;[p stroke];
   if(i==2){
     [rgb(0x282c1e) setFill];[[NSBezierPath bezierPathWithOvalInRect:NSMakeRect(-13,-13,26,26)]fill];
     for(int j=0;j<2;j++)[[NSBezierPath bezierPathWithRoundedRect:NSMakeRect(-31,123+j*34,62,6) xRadius:3 yRadius:3]fill];
   }
   [NSGraphicsContext restoreGraphicsState];
  }
  [NSGraphicsContext.currentContext flushGraphics];
  NSString *p=[NSString stringWithFormat:@"%@/icon_%dx%d%@.png",@(argv[1]),n,n,scale==1?@"":@"@2x"];
  [[b representationUsingType:NSBitmapImageFileTypePNG properties:@{}]writeToFile:p atomically:YES];
 }
}return 0;}
