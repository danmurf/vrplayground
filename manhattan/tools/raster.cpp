// Offline depth buffer. Projected vertices carry reciprocal depth for perspective.
#include <algorithm>
#include <cmath>
struct V {float x,y,d;};
extern "C" void raster(V *points,int count,int w,int h,float *depth,int *owner){
 for(int i=0;i<count;i++){
  auto a=points[3*i],b=points[3*i+1],c=points[3*i+2];
  if(std::min({a.d,b.d,c.d})<=0)continue;
  float det=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  if(std::abs(det)<1e-6)continue;
  int left=std::max(0.f,std::ceil(std::min({a.x,b.x,c.x})));
  int right=std::min(float(w-1),std::max({a.x,b.x,c.x}));
  int top=std::max(0.f,std::ceil(std::min({a.y,b.y,c.y})));
  int bottom=std::min(float(h-1),std::max({a.y,b.y,c.y}));
  for(int y=top;y<=bottom;y++)for(int x=left;x<=right;x++){
   float u=((x-a.x)*(c.y-a.y)-(y-a.y)*(c.x-a.x))/det;
   float v=((y-a.y)*(b.x-a.x)-(x-a.x)*(b.y-a.y))/det;
   if(u<0||v<0||u+v>1)continue;
   float d=a.d+u*(b.d-a.d)+v*(c.d-a.d);
   int k=y*w+x;
   if(d>depth[k]){depth[k]=d;owner[k]=i;}
  }
 }
}
