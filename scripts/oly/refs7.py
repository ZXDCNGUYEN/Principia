# Batch 6: VOI 2023 and VOI 2022. R = reference solutions, B = brute force.
from refs6 import H
R, B = {}, {}
R['voi23dna'] = H + r'''
char s[1000005];int main(){scanf("%s",s);int n=strlen(s);vector<ll>g,gap;ll pend=0;char last=0;auto T=[](ll k){return k*(k+1)/2;};
for(int i=0;i<n;i++){if(s[i]=='?'){pend++;continue;}if(!last){g.push_back(1);gap.push_back(pend);}else if(last==s[i])g.back()+=pend+1;else gap.push_back(pend),g.push_back(1);pend=0;last=s[i];}
if(!last){puts("0");return 0;}g[0]+=gap[0];g.back()+=pend;ll a=T(g[0]),b=-1,x=0;/* a: gap before goes left, b: goes right; keep lengths */
int m=g.size();vector<ll>L(m+1),Rr(m+1);ll d0=0,d1=-(1LL<<60);/* d0/d1: best before block i, block i does not / does own its left gap */(void)a;(void)b;(void)x;
for(int i=0;i<m;i++){ll nx=i+1<m?gap[i+1]:0;ll own=i?gap[i]:0;ll e0=max(d0+T(g[i]+nx),d1+T(g[i]+own+nx)),e1=max(d0+T(g[i]),d1+T(g[i]+own));d0=e0;d1=e1;}
printf("%lld\n",T(n)-max(d0,d1));}
'''
B['voi23dna'] = H + r'''
int main(){string s;cin>>s;vector<int>q;for(size_t i=0;i<s.size();i++)if(s[i]=='?')q.push_back(i);ll b=1e18;for(int m=0;m<1<<(2*q.size());m++){for(size_t i=0;i<q.size();i++)s[q[i]]="ATGX"[m>>(2*i)&3];ll c=0;for(size_t i=0;i<s.size();i++){bool d=0;for(size_t j=i;j<s.size();j++)d|=s[j]!=s[i],c+=d;}b=min(b,c);}cout<<b;}
'''
R['voi23income'] = H + r'''
int n,z=1;vector<int>t;int main(){scanf("%d",&n);vector<int>a(n),l(n),r(n),o(n),p(n),d(n,-1);for(int&x:a)scanf("%d",&x);for(int i=0;i<n;i++)scanf("%d%d",&l[i],&r[i]),l[i]--,r[i]--,o[i]=p[i]=i;
sort(o.begin(),o.end(),[&](int x,int y){return l[x]<l[y];});sort(p.begin(),p.end(),[&](int x,int y){return a[x]>a[y];});vector<int>w(n),ls(n);for(int i=0;i<n;i++)w[o[i]]=i,ls[i]=l[o[i]];
while(z<n)z*=2;t.assign(2*z,-1);for(int i=0;i<n;i++)t[z+i]=r[o[i]];for(int i=z-1;i;i--)t[i]=max(t[2*i],t[2*i+1]);
auto kill=[&](int i){i=w[i]+z;t[i]=-1;for(i/=2;i;i/=2)t[i]=max(t[2*i],t[2*i+1]);};int best=0;
for(int i=0;i<n;){int j=i;vector<int>q;for(;j<n&&a[p[j]]==a[p[i]];j++)if(d[p[j]]<0)d[p[j]]=0,kill(p[j]),q.push_back(p[j]);
for(size_t h=0;h<q.size();h++){int x=q[h];best=max(best,d[x]);int k=upper_bound(ls.begin(),ls.end(),x)-ls.begin();/* indices < k with r >= x */
function<void(int,int,int)>go=[&](int u,int lo,int hi){if(lo>=k||t[u]<x)return;if(hi-lo==1){int y=o[lo];d[y]=d[x]+1;q.push_back(y);t[u]=-1;return;}int m=(lo+hi)/2;go(2*u,lo,m);go(2*u+1,m,hi);t[u]=max(t[2*u],t[2*u+1]);};go(1,0,z);}i=j;}
printf("%d\n",best+1);}
'''
B['voi23income'] = H + r'''
int main(){int n;cin>>n;vector<int>a(n),l(n),r(n);for(int&x:a)cin>>x;for(int i=0;i<n;i++)cin>>l[i]>>r[i];for(int t=1;;t++){auto b=a;for(int i=0;i<n;i++)for(int j=l[i]-1;j<r[i];j++)b[i]=max(b[i],a[j]);if(a==b){cout<<t;return 0;}a=b;}}
'''
R['voi23robot'] = H + r'''
int W,n,q;ll Lx;typedef array<ll,15> V;struct C{int mask=0;V l,r;};map<ll,C>act;multiset<ll>ms;map<ll,ll>gap;
V own(int m){V v;v.fill(1e15);for(int i=0;i<W;i++)if(m>>i&1)v[i]=0;for(int i=1;i<W;i++)v[i]=min(v[i],v[i-1]+1);for(int i=W-2;i>=0;i--)v[i]=min(v[i],v[i+1]+1);return v;}
void dropg(ll c){auto g=gap.find(c);if(g!=gap.end())ms.erase(ms.find(g->second)),gap.erase(g);}
void calc(map<ll,C>::iterator a){dropg(a->first);auto b=next(a);if(b==act.end())return;ll d=b->first-a->first,m=0;for(int i=0;i<W;i++){ll p=a->second.l[i],s=b->second.r[i];m=max(m,p>=s+d?s+d:s>=p+d?p+d:(p+s+d)/2);}gap[a->first]=m;ms.insert(m);}
void L1(map<ll,C>::iterator i){V v=own(i->second.mask);if(i!=act.begin()){auto p=prev(i);for(int k=0;k<W;k++)v[k]=min(v[k],p->second.l[k]+i->first-p->first);}i->second.l=v;}
void R1(map<ll,C>::iterator i){V v=own(i->second.mask);auto p=next(i);if(p!=act.end())for(int k=0;k<W;k++)v[k]=min(v[k],p->second.r[k]+p->first-i->first);i->second.r=v;}
void upd(ll c){auto a=act.lower_bound(c);auto i=a;for(;i!=act.end()&&i->first<=c+W;++i)L1(i);auto e=i;i=act.upper_bound(c);while(i!=act.begin()&&prev(i)->first>=c-W)--i,R1(i);
auto s=i;if(s!=act.begin())--s;for(;s!=act.end();++s){calc(s);if(s==e)break;}}
ll ans(){ll m=ms.empty()?0:*ms.rbegin();auto a=act.begin(),b=prev(act.end());for(int i=0;i<W;i++)m=max({m,a->second.r[i]+a->first-1,b->second.l[i]+Lx-b->first});return m;}
int main(){scanf("%d%lld%d%d",&W,&Lx,&n,&q);for(int i=0,r;i<n;i++){ll c;scanf("%d%lld",&r,&c);act[c].mask|=1<<(r-1);}for(auto i=act.begin();i!=act.end();++i)L1(i);for(auto i=act.end();i!=act.begin();)--i,R1(i);for(auto i=act.begin();i!=act.end();++i)calc(i);printf("%lld\n",ans());
while(q--){int r;ll c;scanf("%d%lld",&r,&c);int&m=act[c].mask;m^=1<<(r-1);if(!m){dropg(c);act.erase(c);}upd(c);printf("%lld\n",ans());}}
'''
B['voi23robot'] = H + r'''
int main(){int w,l,n,q;cin>>w>>l>>n>>q;set<pair<int,int>>s;for(int t=0;t<n+q;t++){int r,c;cin>>r>>c;if(!s.insert({r,c}).second)s.erase({r,c});if(t<n-1)continue;int b=0;for(int i=1;i<=w;i++)for(int j=1;j<=l;j++){int d=1e9;for(auto&x:s)d=min(d,abs(x.first-i)+abs(x.second-j));b=max(b,d);}cout<<b<<"\n";}}
'''
R['voi23wood'] = H + r'''
typedef __int128 LL;int main(){int n,m;ll P,C;scanf("%d%d%lld%lld",&n,&m,&P,&C);vector<ll>a(n),s(m);for(ll&x:a)scanf("%lld",&x);for(ll&x:s)scanf("%lld",&x);sort(a.begin(),a.end());const LL N=-((LL)1<<100);vector<vector<LL>>f(n+1,vector<LL>(1<<m,N));f[0][0]=0;
for(int i=1;i<=n;i++){f[i]=f[i-1];for(int j=0;j<m;j++)if(i>=s[j]){ll d=a[i-1]-a[i-s[j]];LL g=P-(LL)d*d*C;auto&p=f[i-s[j]];for(int k=0;k<1<<m;k++)if(k>>j&1){LL v=max(p[k],p[k^1<<j]);if(v>N/2&&v+g>f[i][k])f[i][k]=v+g;}}}
printf("%lld\n",(ll)f[n].back());}
'''
B['voi23wood'] = H + r'''
int main(){int n,m;ll P,C;cin>>n>>m>>P>>C;vector<ll>a(n),s(m);for(ll&x:a)cin>>x;for(ll&x:s)cin>>x;ll F=1<<n;vector<vector<ll>>f(F,vector<ll>(1<<m,-1e18));f[0][0]=0;for(int u=0;u<F;u++){int low=0;while(low<n&&u>>low&1)low++;if(low==n)continue;for(int k=0;k<1<<m;k++)if(f[u][k]>-1e17){int v=u|1<<low;f[v][k]=max(f[v][k],f[u][k]);int fr=(F-1)^u^(1<<low);for(int t=fr;;t=(t-1)&fr){int g=t|1<<low;int c=__builtin_popcount(g);for(int j=0;j<m;j++)if(c==s[j]){ll lo=1e9,hi=0;for(int i=0;i<n;i++)if(g>>i&1)lo=min(lo,a[i]),hi=max(hi,a[i]);ll&z=f[u|g][k|1<<j];z=max(z,f[u][k]+P-(hi-lo)*(hi-lo)*C);}if(!t)break;}}}cout<<f[F-1].back();}
'''
R['voi23smart'] = H + r'''
int n,z;ll K;vector<int>ys;vector<int>cv;vector<ll>cn,sy;struct E{int x,a,b,d;};
ll sm(ll a,ll b){return (a+b)*(b-a+1)/2;}
void upd(int u,int l,int r,int a,int b,int d){if(a<=l&&r<=b)cv[u]+=d;else{int m=(l+r)/2;if(a<m)upd(2*u,l,m,a,b,d);if(b>m)upd(2*u+1,m,r,a,b,d);}
if(cv[u])cn[u]=ys[r]-ys[l],sy[u]=sm(ys[l],ys[r]-1);else if(r-l==1)cn[u]=sy[u]=0;else cn[u]=cn[2*u]+cn[2*u+1],sy[u]=sy[2*u]+sy[2*u+1];}
void get(int u,int l,int r,ll t,ll&c,ll&s){if(t<ys[l]||!cn[u])return;if(t>=ys[r]-1){c+=cn[u];s+=sy[u];return;}if(cv[u]){c+=t-ys[l]+1;s+=sm(ys[l],t);return;}if(r-l==1)return;int m=(l+r)/2;get(2*u,l,m,t,c,s);get(2*u+1,m,r,t,c,s);}
int main(){scanf("%d%lld",&n,&K);vector<E>e;for(int i=0;i<n;i++){int l,b,r,t;scanf("%d%d%d%d",&l,&b,&r,&t);e.push_back({l,b,t+1,1});e.push_back({r+1,b,t+1,-1});ys.push_back(b);ys.push_back(t+1);}
sort(ys.begin(),ys.end());ys.erase(unique(ys.begin(),ys.end()),ys.end());z=ys.size()-1;for(auto&x:e)x.a=lower_bound(ys.begin(),ys.end(),x.a)-ys.begin(),x.b=lower_bound(ys.begin(),ys.end(),x.b)-ys.begin();sort(e.begin(),e.end(),[](const E&a,const E&b){return a.x<b.x;});
auto G=[&](ll t){ll c=0,s=0;if(t<=0)return (__int128)0;get(1,0,z,t,c,s);return (__int128)(t+1)*c-s;};
auto cnt=[&](ll T){cv.assign(4*z+4,0);cn.assign(4*z+4,0);sy.assign(4*z+4,0);__int128 r=0;for(size_t i=0;i<e.size();){size_t j=i;for(;j<e.size()&&e[j].x==e[i].x;j++)upd(1,0,z,e[j].a,e[j].b,e[j].d);if(j<e.size()&&e[i].x<T)r+=G(T-e[i].x)-G(T-e[j].x);else if(e[i].x>=T)break;i=j;}return r;};
ll lo=2,hi=100000000;while(lo<hi){ll m=(lo+hi)/2;if(cnt(m)>=K)hi=m;else lo=m+1;}printf("%lld\n",lo);}
'''
B['voi23smart'] = H + r'''
int main(){ll n,k;cin>>n>>k;set<pair<int,int>>s;while(n--){int l,b,r,t;cin>>l>>b>>r>>t;for(int x=l;x<=r;x++)for(int y=b;y<=t;y++)s.insert({x,y});}vector<int>v;for(auto&x:s)v.push_back(x.first+x.second);sort(v.begin(),v.end());cout<<v[k-1];}
'''
R['voi23food'] = H + r'''
const ll I=4e18;int n,S;ll q[5005],w[5005],c[5005];vector<int>g[5005];int o[5005],e[5005],tim;ll f[5005][5005];
void dfs(int u,int p){int i=tim++;o[i]=u;for(int v:g[u])if(v!=p)dfs(v,u);e[i]=tim;}
int main(){scanf("%d%d",&n,&S);for(int i=1;i<=n;i++)scanf("%lld%lld%lld",q+i,w+i,c+i);for(int i=1,a,b;i<n;i++)scanf("%d%d",&a,&b),g[a].push_back(b),g[b].push_back(a);dfs(1,0);for(int r=1;r<=S;r++)f[n][r]=I;
for(int i=n-1;i>=0;i--){int u=o[i];ll Q=q[u],W=w[u],C=c[u];ll*a=f[i+1],*b=f[i];for(int r=1;r<=S;r++){b[r]=f[e[i]][r];ll k=(r+W-1)/W;if(k<=Q)b[r]=min(b[r],k*k*C);}
for(int p=0;p<W&&p<=S;p++){int m=(S-p)/W;function<void(int,int,int,int)>go=[&](int l,int r,int x,int y){if(l>r)return;int t=(l+r)/2,op=max<ll>(x,t-Q);ll be=I;for(int j=op;j<=min(y,t-1);j++){ll v=a[p+j*W];if(v>=I)break;v+=(ll)(t-j)*(t-j)*C;if(v<=be)be=v,op=j;}if(p+t*W>0)b[p+t*W]=min(b[p+t*W],be);
/* infeasible states form a suffix, so an all-infinite row splits at its window start */go(l,t-1,x,op);go(t+1,r,op,y);};go(1,m,0,m);}}
printf("%lld\n",f[0][S]>=I?-1:f[0][S]);}
'''
B['voi23food'] = H + r'''
int n,S;ll q[20],w[20],c[20],best=-1;vector<int>g[20];int o[20],pa[20],k[20],cnt;void dfs(int u,int p){o[cnt++]=u;pa[u]=p;for(int v:g[u])if(v!=p)dfs(v,u);}
void go(int i,ll s,ll z){if(i==n){if(s>=S&&(best<0||z<best))best=z;return;}int u=o[i];for(k[u]=0;k[u]<=q[u];k[u]++){if(k[u]&&pa[u]&&!k[pa[u]])break;go(i+1,s+k[u]*w[u],z+k[u]*k[u]*c[u]);}}
int main(){cin>>n>>S;for(int i=1;i<=n;i++)cin>>q[i]>>w[i]>>c[i];for(int i=1,a,b;i<n;i++)cin>>a>>b,g[a].push_back(b),g[b].push_back(a);dfs(1,0);go(0,0,0);cout<<best;}
'''
R['voi22pair'] = H + r'''
int main(){int n,d;scanf("%d%d",&n,&d);map<int,int>m;for(int i=0,x;i<n;i++)scanf("%d",&x),m[x]++;vector<int>v,c;for(auto&x:m)v.push_back(x.first),c.push_back(x.second);int k=v.size();struct E{int s;short x,y;};vector<E>e;for(int i=0;i<k;i++)for(int j=i;j<k;j++)if(i!=j||c[i]>1)e.push_back({v[i]+v[j],(short)i,(short)j});
sort(e.begin(),e.end(),[](const E&a,const E&b){return a.s!=b.s?a.s<b.s:a.x<b.x;});vector<size_t>st;for(size_t i=0;i<e.size();i++)if(!i||e[i].s!=e[i-1].s)st.push_back(i);st.push_back(e.size());int best=0;auto rem=c;
for(size_t g=0;g+1<st.size();g++){size_t i=st[g],ie=st[g+1],j=ie,je=ie;if(d&&g+2<st.size()&&e[ie].s==e[i].s+1)je=st[g+2];size_t i0=i,r=0;auto use=[&](const E&a){int t=a.x==a.y?rem[a.x]/2:min(rem[a.x],rem[a.y]);rem[a.x]-=t;rem[a.y]-=t;r+=t;};
while(i<ie||j<je)if(j<je&&(i==ie||e[j].x<=e[i].x))use(e[j++]);else use(e[i++]);best=max(best,(int)r);for(size_t t=i0;t<je;t++)rem[e[t].x]=c[e[t].x],rem[e[t].y]=c[e[t].y];}printf("%d\n",best);}
'''
B['voi22pair'] = H + r'''
int main(){int n,d;cin>>n>>d;vector<int>a(n);for(int&x:a)cin>>x;int b=0;function<void(int,int,int,int)>go=[&](int u,int lo,int hi,int k){b=max(b,k);int i=0;while(i<n&&u>>i&1)i++;if(i>=n)return;go(u|1<<i,lo,hi,k);for(int j=i+1;j<n;j++)if(!(u>>j&1)){int s=a[i]+a[j];int l=min(lo,s),h=max(hi,s);if(h-l<=d)go(u|1<<i|1<<j,l,h,k+1);}};go(0,2e9,0,0);cout<<b;}
'''
R['voi22graph'] = H + r'''
const ll P=1e9+7;int main(){int n,b;scanf("%d%d",&n,&b);vector<int>a(n+1);for(int i=1;i<=n;i++)scanf("%d",&a[i]);vector<ll>f(b+2),g;f[0]=1;for(int i=n;i;i--){g.assign(b+2,0);for(int c=0;c<=b;c++)if(f[c]){if(a[i]<=0)g[c]=(g[c]+f[c])%P;if(a[i]<0)g[c+1]=(g[c+1]+f[c]*min(i-1,b-c))%P;else if(a[i]>0&&a[i]<=b-c)g[c+1]=(g[c+1]+f[c])%P;}g[b+1]=0;f=g;}ll s=0;for(ll x:f)s+=x;printf("%lld\n",s%P);}
'''
B['voi22graph'] = H + r'''
int main(){int n,b;cin>>n>>b;vector<int>a(n);for(int&x:a)cin>>x;vector<pair<int,int>>e;for(int i=0;i<n;i++)for(int j=0;j<i;j++)e.push_back({j,i});map<vector<int>,bool>ok;for(int m=0;m<1<<e.size();m++){vector<int>d(n),f(n);for(size_t k=0;k<e.size();k++)if(m>>k&1)d[e[k].first]++,d[e[k].second]++,f[e[k].second]++;bool g=1;for(int i=0;i<n;i++)g&=a[i]<0||a[i]==f[i];if(!g)continue;bool z=*max_element(d.begin(),d.end())<=b;auto it=ok.emplace(f,true).first;it->second&=z;}int c=0;for(auto&x:ok)c+=x.second;cout<<c;}
'''
R['voi22net'] = H + r'''
int n,k;ll s;int p[100005];int fd(int x){return p[x]==x?x:p[x]=fd(p[x]);}
int main(){scanf("%d%lld%d",&n,&s,&k);vector<array<ll,3>>a(n);for(int i=0;i<n;i++)scanf("%lld%lld",&a[i][0],&a[i][1]),a[i][2]=i,p[i]=i;vector<array<ll,3>>e;
for(int t=0;t<4;t++){sort(a.begin(),a.end(),[](auto&x,auto&y){return x[0]+x[1]<y[0]+y[1];});map<ll,int>m;for(int i=0;i<n;i++){for(auto it=m.lower_bound(-a[i][1]);it!=m.end();it=m.erase(it)){int j=it->second;ll dx=a[i][0]-a[j][0],dy=a[i][1]-a[j][1];if(dy>dx)break;e.push_back({dx+dy,a[i][2],a[j][2]});}m[-a[i][1]]=i;}
for(auto&x:a){if(t&1)x[0]=-x[0];else swap(x[0],x[1]);}}
sort(e.begin(),e.end());ll r=0;for(auto&x:e){int u=fd(x[1]),v=fd(x[2]);if(u==v)continue;if(x[0]>s){if(!k)break;k--;r+=x[0];}p[u]=v;}printf("%lld\n",r);}
'''
B['voi22net'] = H + r'''
int p[2000];int fd(int x){return p[x]==x?x:p[x]=fd(p[x]);}int main(){int n,k;ll s;cin>>n>>s>>k;vector<ll>x(n),y(n);for(int i=0;i<n;i++)cin>>x[i]>>y[i],p[i]=i;vector<array<ll,3>>e;for(int i=0;i<n;i++)for(int j=0;j<i;j++)e.push_back({abs(x[i]-x[j])+abs(y[i]-y[j]),i,j});sort(e.begin(),e.end());ll r=0;for(auto&z:e){int u=fd(z[1]),v=fd(z[2]);if(u==v)continue;if(z[0]>s){if(!k)break;k--;r+=z[0];}p[u]=v;}cout<<r;}
'''
R['voi22seg'] = H + r'''
const int M=1<<20;ll t[2*M],z[2*M];void add(int u,int l,int r,int b,ll w){/* positions [0,b] */if(b>=r-1){t[u]+=w;z[u]+=w;return;}int m=(l+r)/2;add(2*u,l,m,b,w);if(b>=m)add(2*u+1,m,r,b,w);t[u]=max(t[2*u],t[2*u+1])+z[u];}
int main(){int n;scanf("%d",&n);vector<array<int,3>>a(n);for(auto&x:a)scanf("%d%d%d",&x[1],&x[0],&x[2]);sort(a.begin(),a.end());ll b=0;for(int i=0;i<n;i++){add(1,0,M,a[i][1],a[i][2]);if(i+1==n||a[i+1][0]!=a[i][0])b=max(b,t[1]);}printf("%lld\n",b);}
'''
B['voi22seg'] = H + r'''
int main(){int n;cin>>n;vector<int>l(n),r(n),w(n);for(int i=0;i<n;i++)cin>>l[i]>>r[i]>>w[i];ll b=0;for(int x:l)for(int y:r){ll s=0;for(int i=0;i<n;i++)if(x<=l[i]&&r[i]<=y)s+=w[i];b=max(b,s);}cout<<b;}
'''
R['voi22paint'] = H + r'''
typedef __int128 LL;ll X;struct S{ll x1,y1,x2,y2;int id;bool up;};
LL num(const S&s){return (LL)s.y1*(s.x2-s.x1)+(LL)(s.y2-s.y1)*(X-s.x1);}
struct Cmp{bool operator()(const S*a,const S*b)const{ll da=a->x2-a->x1,db=b->x2-b->x1;LL p=num(*a)*db,q=num(*b)*da;if(p!=q)return p<q;LL u=(LL)(a->y2-a->y1)*db,v=(LL)(b->y2-b->y1)*da;return u!=v?u<v:a<b;}};
int main(){ll W,Hh;int n,m,q;scanf("%lld%lld%d%d%d",&W,&Hh,&n,&m,&q);vector<vector<pair<ll,ll>>>p(n,vector<pair<ll,ll>>(m));vector<S>s;s.reserve(n*m);vector<ll>ar(n+1),my(n+1);vector<int>par(n+1);ar[n]=2*W*Hh;my[n]=ar[n];
struct E{ll x;int t;ll y;int i;};vector<E>e;for(int i=0;i<n;i++){for(auto&v:p[i])scanf("%lld%lld",&v.first,&v.second);ll A=0;for(int j=0;j<m;j++){auto a=p[i][j],b=p[i][(j+1)%m];A+=a.first*b.second-a.second*b.first;if(a.first<b.first)s.push_back({a.first,a.second,b.first,b.second,i,true});else if(a.first>b.first)s.push_back({b.first,b.second,a.first,a.second,i,false});}ar[i]=my[i]=llabs(A);auto l=*min_element(p[i].begin(),p[i].end());e.push_back({l.first,0,l.second,i});}
for(int i=0;i<(int)s.size();i++)e.push_back({s[i].x2,1,0,i}),e.push_back({s[i].x1,2,0,i});for(int i=0;i<q;i++){ll x,y;scanf("%lld%lld",&x,&y);e.push_back({x,0,y,n+i});}
sort(e.begin(),e.end(),[](const E&a,const E&b){return a.x!=b.x?a.x<b.x:a.t<b.t;});set<S*,Cmp>st;vector<set<S*,Cmp>::iterator>it(s.size());vector<int>an(q);
struct K{ll y;};for(auto&z:e){X=z.x;if(z.t==1)st.erase(it[z.i]);else if(z.t==2)it[z.i]=st.insert(&s[z.i]).first;else{S pt{X-1,z.y,X+1,z.y,-1,false};
/* first edge strictly above the point */auto h=partition_point_set:0;(void)h;}}
}
'''
R['voi22paint'] = R['voi22paint'].replace('''struct K{ll y;};''', '').replace('''S pt{X-1,z.y,X+1,z.y,-1,false};
/* first edge strictly above the point */auto h=partition_point_set:0;(void)h;}}
}''', '''/* first edge strictly above the point */auto h=st.lower_bound(z.y);int c=h==st.end()?n:(*h)->up?(*h)->id:par[(*h)->id];if(z.i<n)par[z.i]=c,my[c]-=ar[z.i];else an[z.i-n]=c;}}
for(int c:an)printf("%lld.%c\\n",my[c]/2,my[c]%2?'5':'0');}''').replace('struct Cmp{', 'struct Cmp{typedef void is_transparent;bool operator()(const S*a,ll y)const{return num(*a)<=(LL)y*(a->x2-a->x1);}bool operator()(ll y,const S*a)const{return (LL)y*(a->x2-a->x1)<num(*a);}')
B['voi22paint'] = H + r'''
typedef pair<ll,ll> P;ll cr(P a,P b,P c){return (b.first-a.first)*(c.second-a.second)-(b.second-a.second)*(c.first-a.first);}
int main(){ll W,Hh;int n,m,q;cin>>W>>Hh>>n>>m>>q;vector<vector<P>>p(n,vector<P>(m));vector<ll>A(n);for(int i=0;i<n;i++){for(auto&v:p[i])cin>>v.first>>v.second;ll s=0;for(int j=1;j+1<m;j++)s+=cr(p[i][0],p[i][j],p[i][j+1]);A[i]=llabs(s);}
auto in=[&](int i,P z){for(int j=0;j<m;j++)if(cr(p[i][j],p[i][(j+1)%m],z)>=0)return false;return true;};
auto host=[&](P z,int sk){int b=-1;for(int i=0;i<n;i++)if(i!=sk&&in(i,z)&&(b<0||A[i]<A[b]))b=i;return b;};vector<int>par(n);for(int i=0;i<n;i++)par[i]=host(p[i][0],i);
while(q--){P z;cin>>z.first>>z.second;int h=host(z,-1);ll s=h<0?2*W*Hh:A[h];for(int i=0;i<n;i++)if(par[i]==h)s-=A[i];cout<<s/2<<(s%2?".5":".0")<<"\n";}}
'''
R['voi22matrix'] = H + r'''
const ll P=1e9+7;/* c[b] = how many i<=n have bit b set in g(i), g = 0-based class: g(1)=0, otherwise the index of the smallest prime factor */
ll bits(ll x,int b){/* numbers in [0,x] with bit b */x++;ll f=1LL<<(b+1);return x/f*(f/2)+max(0LL,x%f-f/2);}
vector<ll> f(ll n){vector<ll>c(31);ll s=sqrtl(n);while(s*s>n)s--;while((s+1)*(s+1)<=n)s++;vector<ll>lo(s+2),hi(s+2);for(ll i=1;i<=s;i++)lo[i]=i-1,hi[i]=n/i-1;ll k=0;for(ll p=2;p<=s;p++)if(lo[p]!=lo[p-1]){k++;ll q=lo[p-1];ll cnt=0;
{ll v=p*p<=n?(p<=s?hi[p]:0)-q:0;cnt=v+1;}for(int b=0;b<31;b++)if(k>>b&1)c[b]+=cnt;
for(ll i=1;i<=s&&n/i>=p*p;i++){ll z=i*p;hi[i]-=(z<=s?hi[z]:lo[n/z])-q;}for(ll i=s;i>=p*p;i--)lo[i]-=lo[i/p]-q;}
ll all=n==1?0:hi[1];for(int b=0;b<31;b++)c[b]+=bits(all,b)-bits(k,b);return c;}
int main(){ll m,n;scanf("%lld%lld",&m,&n);auto a=f(m),b=f(n);ll r=m%P*(n%P)%P;for(int i=0;i<31;i++){ll t=(a[i]%P*((n-b[i])%P)+(m-a[i])%P*(b[i]%P))%P;r=(r+t*((1LL<<i)%P))%P;}printf("%lld\n",r);}
'''
B['voi22matrix'] = H + r'''
int main(){int m,n;cin>>m>>n;vector<vector<int>>a(m+1,vector<int>(n+1));ll s=0;for(int i=1;i<=m;i++)for(int j=1;j<=n;j++){set<int>u;for(int k=1;k<j;k++)if(__gcd(k,j)==1)u.insert(a[i][k]);for(int k=1;k<i;k++)if(__gcd(k,i)==1)u.insert(a[k][j]);int v=1;while(u.count(v))v++;a[i][j]=v;s+=v;}cout<<s%1000000007;}
'''
