# Batch 3: USACO 2020-2022 Silver, JOI Final 2019-2024, APIO 2012-2015, IOI 2005-2009. R = reference, B = independent brute force.
from refs1 import HDR, R, B
_old = set(R)

R['loan'] = HDR + r'''
int main(){ll n,k,m;cin>>n>>k>>m;auto ok=[&](ll x){ll r=n,d=k;while(d>0&&r>0){ll y=r/x;if(y<=m)return (r+m-1)/m<=d;ll c=(r-y*x)/y+1;if(c>d)c=d;r-=c*y;d-=c;}return r<=0;};
ll lo=1,hi=n;while(lo<hi){ll x=(lo+hi+1)/2;if(ok(x))lo=x;else hi=x-1;}cout<<lo<<endl;}
'''
B['loan'] = HDR + r'''
int main(){ll n,k,m;cin>>n>>k>>m;for(ll x=n;x>=1;x--){ll g=0;for(int d=0;d<k;d++)g+=max(m,g<n?(n-g)/x:0);if(g>=n){cout<<x<<endl;return 0;}}}
'''
R['wormsort'] = HDR + r'''
int f[200005];int F(int x){return f[x]==x?x:f[x]=F(f[x]);}
int main(){int n,m;scanf("%d %d",&n,&m);vector<int>p(n+1);for(int i=1;i<=n;i++)scanf("%d",&p[i]),f[i]=i;vector<array<int,3>>e(m);for(auto&x:e)scanf("%d %d %d",&x[1],&x[2],&x[0]);
sort(e.rbegin(),e.rend());int i=1,ans=-1;size_t j=0;while(i<=n){if(F(i)==F(p[i])){i++;continue;}ans=e[j][0];f[F(e[j][1])]=F(e[j][2]);j++;}printf("%d\n",ans);}
'''
B['wormsort'] = HDR + r'''
int main(){int n,m;cin>>n>>m;vector<int>p(n+1);bool s=true;for(int i=1;i<=n;i++){cin>>p[i];s&=p[i]==i;}vector<array<int,3>>e(m);for(auto&x:e)cin>>x[0]>>x[1]>>x[2];if(s){puts("-1");return 0;}int best=0;
for(auto&t:e){vector<vector<char>>r(n+1,vector<char>(n+1,0));for(int i=1;i<=n;i++)r[i][i]=1;for(auto&x:e)if(x[2]>=t[2])r[x[0]][x[1]]=r[x[1]][x[0]]=1;for(int k=1;k<=n;k++)for(int i=1;i<=n;i++)for(int j=1;j<=n;j++)if(r[i][k]&&r[k][j])r[i][j]=1;
bool ok=true;for(int i=1;i<=n;i++)ok&=r[i][p[i]];if(ok)best=max(best,t[2]);}cout<<best<<endl;}
'''
R['berries'] = HDR + r'''
int main(){int n,k;cin>>n>>k;vector<int>a(n);for(auto&x:a)cin>>x;ll best=0;for(int b=1;b<=1000;b++){ll full=0;for(int x:a)full+=x/b;if(full<k/2)break;if(full>=k){best=max(best,(ll)b*(k/2));continue;}
ll s=(full-k/2)*b;vector<int>r;for(int x:a)r.push_back(x%b);sort(r.rbegin(),r.rend());for(int i=0;i<n&&i<k-full;i++)s+=r[i];best=max(best,s);}cout<<best<<endl;}
'''
B['berries'] = HDR + r'''
int n,k,best=0;int a[10],c[20];void go(int i){if(i==k){int s=0;for(int j=k/2;j<k;j++)s+=c[j];best=max(best,s);return;}int mx=i?c[i-1]:100;c[i]=0;go(k==i+1?k:i+1);
for(int t=0;t<n;t++)for(int v=1;v<=min(a[t],mx);v++){a[t]-=v;c[i]=v;go(i+1);a[t]+=v;}c[i]=0;}
int main(){cin>>n>>k;for(int i=0;i<n;i++)cin>>a[i];go(0);cout<<best<<endl;}
'''
R['swapity'] = HDR + r'''
int main(){int n,m,k;scanf("%d %d %d",&n,&m,&k);vector<int>p(n);iota(p.begin(),p.end(),0);while(m--){int l,r;scanf("%d %d",&l,&r);reverse(p.begin()+l-1,p.begin()+r);}
vector<int>a(n);vector<char>v(n,0);for(int i=0;i<n;i++)if(!v[i]){vector<int>c;int x=i;while(!v[x]){v[x]=1;c.push_back(x);x=p[x];}int L=c.size();for(int j=0;j<L;j++)a[c[j]]=c[(j+k)%L];}for(int x:a)printf("%d\n",x+1);}
'''
B['swapity'] = HDR + r'''
int main(){int n,m,k;cin>>n>>m>>k;vector<int>p(n);iota(p.begin(),p.end(),1);vector<pair<int,int>>q(m);for(auto&x:q)cin>>x.first>>x.second;while(k--)for(auto&x:q)reverse(p.begin()+x.first-1,p.begin()+x.second);for(int x:p)cout<<x<<"\n";}
'''
R['trisum'] = HDR + r'''
const ll M=1e9+7;int main(){int n;scanf("%d",&n);vector<pair<int,int>>p(n);for(auto&x:p)scanf("%d %d",&x.first,&x.second);vector<ll>s[2];
for(int t=0;t<2;t++){s[t].assign(n,0);map<int,vector<pair<int,int>>>g;for(int i=0;i<n;i++)g[t?p[i].second:p[i].first].push_back({t?p[i].first:p[i].second,i});
 for(auto&kv:g){auto&v=kv.second;sort(v.begin(),v.end());ll tot=0;for(auto&x:v)tot+=x.first;ll pre=0;int c=v.size();for(int i=0;i<c;i++){s[t][v[i].second]=((ll)v[i].first*i-pre)+(tot-pre-(ll)v[i].first*(c-i));pre+=v[i].first;}}}
ll a=0;for(int i=0;i<n;i++)a=(a+(s[0][i]%M)*(s[1][i]%M))%M;printf("%lld\n",a);}
'''
B['trisum'] = HDR + r'''
int main(){int n;cin>>n;vector<ll>x(n),y(n);for(int i=0;i<n;i++)cin>>x[i]>>y[i];ll a=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)for(int k=0;k<n;k++)if(i!=j&&i!=k&&j!=k&&x[i]==x[j]&&y[i]==y[k])a+=llabs(y[j]-y[i])*llabs(x[k]-x[i]);cout<<a%1000000007<<endl;}
'''
R['clocktree'] = HDR + r'''
int main(){int n;cin>>n;vector<int>a(n+1),d(n+1,-1);for(int i=1;i<=n;i++)cin>>a[i];vector<vector<int>>g(n+1);for(int i=1;i<n;i++){int x,y;cin>>x>>y;g[x].push_back(y);g[y].push_back(x);}
int s[2]={0,0},c[2]={0,0};queue<int>q;q.push(1);d[1]=0;while(!q.empty()){int u=q.front();q.pop();s[d[u]]+=a[u];c[d[u]]++;for(int v:g[u])if(d[v]<0)d[v]=!d[u],q.push(v);}
int df=((s[0]-s[1])%12+12)%12;cout<<(df==0?n:df==1?c[0]:df==11?c[1]:0)<<endl;}
'''
B['clocktree'] = HDR + r'''
int main(){int n;cin>>n;vector<int>a(n);for(auto&x:a){cin>>x;x%=12;}vector<vector<int>>g(n);for(int i=1;i<n;i++){int x,y;cin>>x>>y;x--;y--;g[x].push_back(y);g[y].push_back(x);}
vector<int>pw(n+1,1);for(int i=0;i<n;i++)pw[i+1]=pw[i]*12;int st=0;for(int i=0;i<n;i++)st+=a[i]*pw[i];int ans=0;for(int r=0;r<n;r++){vector<char>v(pw[n]*n,0);queue<int>q;q.push(st*n+r);v[st*n+r]=1;bool ok=false;
while(!q.empty()){int z=q.front();q.pop();int s=z/n,u=z%n;if(s==0){ok=true;break;}for(int w:g[u]){int c=s/pw[w]%12;int t=s-c*pw[w]+(c+1)%12*pw[w];if(!v[t*n+w])v[t*n+w]=1,q.push(t*n+w);}}ans+=ok;}cout<<ans<<endl;}
'''
R['spacedout'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<vector<int>>a(n,vector<int>(n));for(auto&r:a)for(auto&x:r)scanf("%d",&x);ll s1=0,s2=0;for(int i=0;i<n;i++){ll r[2]={0,0},c[2]={0,0};for(int j=0;j<n;j++)r[j&1]+=a[i][j],c[j&1]+=a[j][i];s1+=max(r[0],r[1]);s2+=max(c[0],c[1]);}printf("%lld\n",max(s1,s2));}
'''
B['spacedout'] = HDR + r'''
int main(){int n;cin>>n;vector<int>a(n*n);for(auto&x:a)cin>>x;int best=0;for(int m=0;m<(1<<(n*n));m++){bool ok=true;for(int i=0;i+1<n&&ok;i++)for(int j=0;j+1<n;j++){int p=i*n+j;if((m>>p&1)+(m>>(p+1)&1)+(m>>(p+n)&1)+(m>>(p+n+1)&1)!=2){ok=false;break;}}
if(ok){int s=0;for(int i=0;i<n*n;i++)if(m>>i&1)s+=a[i];best=max(best,s);}}cout<<best<<endl;}
'''
R['dance'] = HDR + r'''
int main(){int n,k;scanf("%d %d",&n,&k);vector<int>p(n+1);vector<vector<int>>s(n+1);for(int i=1;i<=n;i++)p[i]=i,s[i].push_back(i);while(k--){int a,b;scanf("%d %d",&a,&b);swap(p[a],p[b]);s[p[a]].push_back(a);s[p[b]].push_back(b);}
vector<int>to(n+1),ans(n+1,0),cnt(n+1,0);for(int i=1;i<=n;i++)to[p[i]]=i;for(int i=1;i<=n;i++)if(!ans[i]){vector<int>c;int x=i;do{c.push_back(x);x=to[x];}while(x!=i);int d=0;for(int y:c)for(int q:s[y])if(!cnt[q]++)d++;for(int y:c)for(int q:s[y])cnt[q]=0;for(int y:c)ans[y]=d;}
for(int i=1;i<=n;i++)printf("%d\n",ans[i]);}
'''
B['dance'] = HDR + r'''
int main(){int n,k;cin>>n>>k;vector<pair<int,int>>q(k);for(auto&x:q)cin>>x.first>>x.second;vector<int>p(n+1);vector<set<int>>s(n+1);for(int i=1;i<=n;i++)p[i]=i,s[i].insert(i);for(int t=0;t<n+2;t++)for(auto&x:q){swap(p[x.first],p[x.second]);s[p[x.first]].insert(x.first);s[p[x.second]].insert(x.second);}for(int i=1;i<=n;i++)cout<<s[i].size()<<"\n";}
'''
R['notime'] = HDR + r'''
int n,q;vector<int>calc(const string&s){vector<int>r(n+1,0);vector<char>st;for(int i=0;i<n;i++){while(!st.empty()&&st.back()>s[i])st.pop_back();r[i+1]=r[i];if(st.empty()||st.back()<s[i])r[i+1]++,st.push_back(s[i]);}return r;}
int main(){string s;ios::sync_with_stdio(false);cin.tie(0);cin>>n>>q>>s;auto p=calc(s);reverse(s.begin(),s.end());auto t=calc(s);while(q--){int a,b;cin>>a>>b;cout<<p[a-1]+t[n-b]<<"\n";}}
'''
B['notime'] = HDR + r'''
string s;int f(int l,int r){if(l>r)return 0;char m=*min_element(s.begin()+l,s.begin()+r+1);int c=1,st=l;for(int i=l;i<=r+1;i++)if(i>r||s[i]==m){c+=f(st,i-1);st=i+1;}return c;}
int main(){int n,q;cin>>n>>q>>s;while(q--){int a,b;cin>>a>>b;cout<<f(0,a-2)+f(b,n-1)<<"\n";}}
'''
R['comfy'] = HDR + r'''
const int O=1010;static bool g[3030][3030];int dx[]={1,-1,0,0},dy[]={0,0,1,-1};
int main(){int n;scanf("%d",&n);int add=0;while(n--){int x,y;scanf("%d %d",&x,&y);x+=O;y+=O;vector<pair<int,int>>st;if(g[x][y])add--;else st.push_back({x,y});
while(!st.empty()){auto[a,b]=st.back();st.pop_back();if(g[a][b])continue;g[a][b]=1;for(int k=-1;k<4;k++){int u=a+(k<0?0:dx[k]),v=b+(k<0?0:dy[k]);if(!g[u][v])continue;int c=0,e=-1;for(int d=0;d<4;d++)if(g[u+dx[d]][v+dy[d]])c++;else e=d;if(c==3)st.push_back({u+dx[e],v+dy[e]}),add++;}
 // a cell may be queued twice; count it once
 sort(st.begin(),st.end());int z=st.size();st.erase(unique(st.begin(),st.end()),st.end());add-=z-(int)st.size();}
printf("%d\n",add);}}
'''
B['comfy'] = HDR + r'''
int main(){int n;cin>>n;vector<pair<int,int>>p;while(n--){int x,y;cin>>x>>y;p.push_back({x,y});set<pair<int,int>>s(p.begin(),p.end());bool ch=true;while(ch){ch=false;for(auto c:s){vector<pair<int,int>>e;int k=0;for(auto d:vector<pair<int,int>>{{0,1},{1,0},{0,-1},{-1,0}}){pair<int,int>t{c.first+d.first,c.second+d.second};if(s.count(t))k++;else e.push_back(t);}if(k==3){s.insert(e[0]);ch=true;break;}}}cout<<s.size()-p.size()<<"\n";}}
'''
R['yearcow'] = HDR + r'''
int main(){int n,k;scanf("%d %d",&n,&k);vector<ll>b;b.push_back(0);for(int i=0;i<n;i++){ll x;scanf("%lld",&x);b.push_back((x+11)/12);}sort(b.begin(),b.end());b.erase(unique(b.begin(),b.end()),b.end());vector<ll>g;for(size_t i=1;i<b.size();i++)g.push_back(b[i]-b[i-1]-1);sort(g.rbegin(),g.rend());ll r=b.back();for(int i=0;i<k-1&&i<(int)g.size();i++)r-=g[i];printf("%lld\n",r*12);}
'''
B['yearcow'] = HDR + r'''
int main(){int n,k;cin>>n>>k;int need=0;for(int i=0;i<n;i++){int x;cin>>x;need|=1<<((x-1)/12);}int best=1e9;for(int m=0;m<(1<<12);m++)if((m&need)==need){int runs=0;for(int i=0;i<12;i++)if((m>>i&1)&&!(m>>(i+1)&1))runs++;int j=runs+((m&1)?0:1);if(j<=k)best=min(best,12*__builtin_popcount(m));}cout<<best<<endl;}
'''
R['green'] = HDR + r'''
int n;vector<vector<int>>a;ll cnt(int lim){vector<int>h(n,0);ll r=0;for(int i=0;i<n;i++){vector<pair<int,int>>st;ll cur=0;for(int j=0;j<n;j++){h[j]=a[i][j]>=lim?h[j]+1:0;int w=1;while(!st.empty()&&st.back().first>=h[j]){cur-=(ll)st.back().first*st.back().second;w+=st.back().second;st.pop_back();}st.push_back({h[j],w});cur+=(ll)h[j]*w;r+=cur;}}return r;}
int main(){scanf("%d",&n);a.assign(n,vector<int>(n));for(auto&r:a)for(auto&x:r)scanf("%d",&x);printf("%lld\n",cnt(100)-cnt(101));}
'''
B['green'] = HDR + r'''
int main(){int n;cin>>n;vector<vector<int>>a(n,vector<int>(n));for(auto&r:a)for(auto&x:r)cin>>x;ll c=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)for(int k=i;k<n;k++)for(int l=j;l<n;l++){int m=1000;for(int x=i;x<=k;x++)for(int y=j;y<=l;y++)m=min(m,a[x][y]);c+=m==100;}cout<<c<<endl;}
'''
R['soulmates'] = HDR + r'''
int main(){int t;cin>>t;while(t--){ll a,b;cin>>a>>b;ll best=LLONG_MAX,c=0;for(;;){ll low=0;for(int j=0;j<62&&(b>>j)>0;j++){if(j)low+=(b>>(j-1))&1;ll h=b>>j;if(h>=a)best=min(best,c+(h-a)+j+low);}if(a==1)break;if(a&1)a++,c++;a/=2;c++;}cout<<best<<"\n";}}
'''
B['soulmates'] = HDR + r'''
int main(){int t;cin>>t;while(t--){int a,b;cin>>a>>b;const int L=2000;vector<int>d(L+1,-1);queue<int>q;q.push(a);d[a]=0;while(!q.empty()){int u=q.front();q.pop();for(int v:{u*2,u+1,u%2?0:u/2})if(v>0&&v<=L&&d[v]<0)d[v]=d[u]+1,q.push(v);}cout<<d[b]<<"\n";}}
'''
R['frisbee'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<int>h(n),st;ll s=0;for(int i=0;i<n;i++){scanf("%d",&h[i]);while(!st.empty()){s+=i-st.back()+1;if(h[st.back()]>h[i])break;st.pop_back();}st.push_back(i);}printf("%lld\n",s);}
'''
B['frisbee'] = HDR + r'''
int main(){int n;cin>>n;vector<int>h(n);for(auto&x:h)cin>>x;ll s=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){bool ok=true;for(int k=i+1;k<j;k++)ok&=h[k]<min(h[i],h[j]);if(ok)s+=j-i+1;}cout<<s<<endl;}
'''
R['veg3'] = HDR + r'''
int main(){int n;string s;cin>>n>>s;string C="RGY";vector<int>pos[3];vector<vector<int>>c(3,vector<int>(n+1,0));for(int i=0;i<n;i++){int k=C.find(s[i]);for(int t=0;t<3;t++)c[t][i+1]=c[t][i]+(t==k);pos[k].push_back(i);}
int a=pos[0].size(),b=pos[1].size(),d=pos[2].size();const int INF=1e9;auto id=[&](int x,int y,int z){return ((size_t)x*(b+1)+y)*(d+1)+z;};vector<array<int,3>>f((size_t)(a+1)*(b+1)*(d+1),{INF,INF,INF});f[0]={0,0,0};int best=INF;
for(int x=0;x<=a;x++)for(int y=0;y<=b;y++)for(int z=0;z<=d;z++){auto cur=f[id(x,y,z)];int u[3]={x,y,z};bool first=x+y+z==0;if(x+y+z==n){best=min({cur[0],cur[1],cur[2]});break;}
 for(int k=0;k<3;k++)if(u[k]<(int)pos[k].size()){int m=INF;for(int l=0;l<3;l++)if(first||l!=k)m=min(m,cur[l]);if(m>=INF)continue;int p=pos[k][u[k]],w=0;for(int l=0;l<3;l++)if(l!=k)w+=max(0,c[l][p]-u[l]);auto&t=f[id(x+(k==0),y+(k==1),z+(k==2))];t[k]=min(t[k],m+w);}}
printf("%d\n",best>=INF?-1:best);}
'''
B['veg3'] = HDR + r'''
int main(){int n;string s;cin>>n>>s;map<string,int>d;queue<string>q;q.push(s);d[s]=0;while(!q.empty()){string u=q.front();q.pop();bool ok=true;for(int i=1;i<n;i++)ok&=u[i]!=u[i-1];if(ok){cout<<d[u]<<endl;return 0;}for(int i=1;i<n;i++){string v=u;swap(v[i],v[i-1]);if(!d.count(v))d[v]=d[u]+1,q.push(v);}}cout<<-1<<endl;}
'''
R['stamps3'] = HDR + r'''
int main(){int n;ll L;cin>>n>>L;vector<ll>x(n+2),t(n+2);for(int i=1;i<=n;i++)cin>>x[i];for(int i=1;i<=n;i++)cin>>t[i];x[0]=0;x[n+1]=L;t[0]=t[n+1]=-1;const ll INF=4e18;int best=0;
// f[r][c][s]: r stamps passed clockwise, l counter-clockwise (rolled), c collected
typedef vector<vector<array<ll,2>>> T;T f(n+1,vector<array<ll,2>>(n+1,{INF,INF})),g;f[0][0]={0,0};
for(int l=0;l<=n;l++){g.assign(n+1,vector<array<ll,2>>(n+1,{INF,INF}));for(int r=0;l+r<=n;r++)for(int c=0;c<=l+r;c++)for(int s=0;s<2;s++){ll v=f[r][c][s];if(v>=INF)continue;best=max(best,c);if(l+r==n)continue;ll p=s?(l?x[n+1-l]-L:0):x[r];
 {ll w=v+x[r+1]-p;int k=c+(w<=t[r+1]);f[r+1][k][0]=min(f[r+1][k][0],w);}{ll w=v+p-(x[n-l]-L);int k=c+(w<=t[n-l]);g[r][k][1]=min(g[r][k][1],w);}}f.swap(g);}
cout<<best<<endl;}
'''
B['stamps3'] = HDR + r'''
int n;ll L,x[20],t[20];int best=0;void go(int l,int r,ll p,ll w,int c){best=max(best,c);if(l+r==n)return;{ll q=x[r],v=w+q-p;go(l,r+1,q,v,c+(v<=t[r]));}{ll q=x[n-1-l]-L,v=w+p-q;go(l+1,r,q,v,c+(v<=t[n-1-l]));}}
int main(){cin>>n>>L;for(int i=0;i<n;i++)cin>>x[i];for(int i=0;i<n;i++)cin>>t[i];go(0,0,0,0,0);cout<<best<<endl;}
'''
R['snowball'] = HDR + r'''
int main(){int n,q;scanf("%d %d",&n,&q);vector<ll>x(n),w(q+1,0),R(q+1,0),L(q+1,0),a(n,0);for(auto&v:x)scanf("%lld",&v);ll s=0;for(int i=1;i<=q;i++){scanf("%lld",&w[i]);s+=w[i];R[i]=max(R[i-1],s);L[i]=max(L[i-1],-s);}
a[0]+=L[q];a[n-1]+=R[q];for(int i=0;i+1<n;i++){ll d=x[i+1]-x[i];if(R[q]+L[q]<=d){a[i]+=R[q];a[i+1]+=L[q];continue;}int lo=1,hi=q;while(lo<hi){int m=(lo+hi)/2;if(R[m]+L[m]>d)hi=m;else lo=m+1;}
if(w[lo]>0){a[i+1]+=L[lo];a[i]+=d-L[lo];}else{a[i]+=R[lo];a[i+1]+=d-R[lo];}}for(ll v:a)printf("%lld\n",v);}
'''
B['snowball'] = HDR + r'''
int main(){int n,q;cin>>n>>q;vector<ll>x(n),a(n,0);for(auto&v:x)cin>>v;set<ll>g;while(q--){ll w;cin>>w;for(ll t=0;t<llabs(w);t++){vector<ll>c;for(int i=0;i<n;i++){ll cell=w>0?x[i]:x[i]-1;if(!g.count(cell))a[i]++,c.push_back(cell);x[i]+=w>0?1:-1;}for(ll v:c)g.insert(v);}}for(ll v:a)cout<<v<<"\n";}
'''
R['castella'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>v(n),p(n);ll s=0;for(int i=0;i<n;i++){ll a;scanf("%lld",&a);ll k=a&-a;s+=k;p[i]=s;v[i]=a/k;}int q;scanf("%d",&q);while(q--){ll x;scanf("%lld",&x);printf("%lld\n",v[lower_bound(p.begin(),p.end(),x)-p.begin()]);}}
'''
B['castella'] = HDR + r'''
int main(){int n;cin>>n;vector<ll>v(n);for(auto&x:v)cin>>x;for(;;){int k=-1;for(int i=0;i<(int)v.size();i++)if(v[i]%2==0)k=i;if(k<0)break;v[k]/=2;v.insert(v.begin()+k,v[k]);}int q;cin>>q;while(q--){ll x;cin>>x;cout<<v[x-1]<<"\n";}}
'''
R['selfstudy'] = HDR + r'''
int main(){int n;ll m;scanf("%d %lld",&n,&m);vector<ll>a(n),b(n);for(auto&x:a)scanf("%lld",&x);for(auto&x:b)scanf("%lld",&x);ll hi=0;for(int i=0;i<n;i++){a[i]=max(a[i],b[i]);hi=max(hi,a[i]);}hi*=m;ll lo=0;
while(lo<hi){ll x=lo+(hi-lo+1)/2;__int128 fr=0,nd=0;for(int i=0;i<n;i++){ll c=(x+a[i]-1)/a[i];if(c<=m)fr+=m-c;else nd+=(x-m*a[i]+b[i]-1)/b[i];}if(nd<=fr)lo=x;else hi=x-1;}printf("%lld\n",lo);}
'''
B['selfstudy'] = HDR + r'''
int n,m;ll a[5],b[5],v[5],best=0;void go(int i){if(i==n*m){best=max(best,*min_element(v,v+n));return;}int c=i%n;v[c]+=a[c];go(i+1);v[c]-=a[c];for(int j=0;j<n;j++){v[j]+=b[j];go(i+1);v[j]-=b[j];}}
int main(){cin>>n>>m;for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<n;i++)cin>>b[i];go(0);cout<<best<<endl;}
'''
R['stones2'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<int>a(n);map<int,int>l;for(int i=0;i<n;i++)scanf("%d",&a[i]),l[a[i]]=i;for(int i=0;i<n;){int c=a[i],e=l[c];for(;i<=e;i++)printf("%d\n",c);}}
'''
B['stones2'] = HDR + r'''
int main(){int n;cin>>n;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];for(int j=i-1;j>=0;j--)if(a[j]==a[i]){for(int k=j+1;k<i;k++)a[k]=a[i];break;}}for(int x:a)cout<<x<<"\n";}
'''
R['roomtemp'] = HDR + r'''
int main(){int n;ll t;scanf("%d %lld",&n,&t);vector<ll>a(n);for(auto&x:a)scanf("%lld",&x),x%=t;sort(a.begin(),a.end());ll g=a[0]+t-a[n-1];for(int i=1;i<n;i++)g=max(g,a[i]-a[i-1]);printf("%lld\n",(t-g+1)/2);}
'''
B['roomtemp'] = HDR + r'''
int main(){int n;ll t;cin>>n>>t;vector<ll>a(n);for(auto&x:a)cin>>x;ll best=1e18;for(ll x=-3*t;x<=60;x++){ll w=0;for(ll v:a){ll d=1e18;for(int k=0;k<200;k++)d=min(d,llabs(x-(v-k*t)));w=max(w,d);}best=min(best,w);}cout<<best<<endl;}
'''
R['dispatch'] = HDR + r'''
int main(){int n;ll m;scanf("%d %lld",&n,&m);vector<int>b(n+1);vector<ll>c(n+1),l(n+1),s(n+1,0);vector<priority_queue<ll>>q(n+1);for(int i=1;i<=n;i++)scanf("%d %lld %lld",&b[i],&c[i],&l[i]);ll best=0;
for(int i=n;i>=1;i--){q[i].push(c[i]);s[i]+=c[i];while(s[i]>m){s[i]-=q[i].top();q[i].pop();}best=max(best,l[i]*(ll)q[i].size());int p=b[i];if(!p)continue;if(q[p].size()<q[i].size())swap(q[p],q[i]);while(!q[i].empty())q[p].push(q[i].top()),q[i].pop();s[p]+=s[i];}printf("%lld\n",best);}
'''
B['dispatch'] = HDR + r'''
int main(){int n;ll m;cin>>n>>m;vector<ll>b(n+1),c(n+1),l(n+1);for(int i=1;i<=n;i++)cin>>b[i]>>c[i]>>l[i];ll best=0;for(int i=1;i<=n;i++){vector<ll>v;for(int j=i;j<=n;j++){int u=j;while(u>i)u=b[u];if(u==i)v.push_back(c[j]);}sort(v.begin(),v.end());ll s=0,k=0;for(ll x:v)if(s+x<=m)s+=x,k++;else break;best=max(best,k*l[i]);}cout<<best<<endl;}
'''
R['splitseq'] = HDR + r'''
int main(){int n,k;scanf("%d %d",&n,&k);vector<ll>s(n+1,0);for(int i=1;i<=n;i++){scanf("%lld",&s[i]);s[i]+=s[i-1];}vector<ll>f(n+1,0),g(n+1,0);
// g[i]=max_j f[j]+s[j]*(s[i]-s[j]); line slope s[j], intercept f[j]-s[j]^2
for(int t=1;t<=k;t++){vector<int>q;size_t h=0;auto K=[&](int j){return f[j]-s[j]*s[j];};fill(g.begin(),g.end(),-1);
 for(int i=t+1;i<=n;i++){int j=i-1;bool skip=false;while(q.size()>h){int a=q.back();if(s[a]==s[j]){if(K(a)>=K(j)){skip=true;break;}q.pop_back();continue;}if(q.size()-h>=2){int b=q[q.size()-2];if((__int128)(K(j)-K(b))*(s[a]-s[b])>=(__int128)(K(a)-K(b))*(s[j]-s[b])){q.pop_back();continue;}}break;}if(!skip)q.push_back(j);
  while(q.size()-h>=2&&s[q[h]]*s[i]+K(q[h])<=s[q[h+1]]*s[i]+K(q[h+1]))h++;g[i]=s[q[h]]*s[i]+K(q[h]);}f=g;for(int i=0;i<=t;i++)f[i]=0;}
printf("%lld\n",f[n]);}
'''
B['splitseq'] = HDR + r'''
int n,k;ll s[20],memo[20][20][20];ll go(int l,int r,int c){if(c==0)return 0;if(r-l<c+1)return -1e15;ll&m=memo[l][r][c];if(m>=0)return m;ll b=-1e15;for(int x=l+1;x<r;x++)for(int a=0;a<c;a++)b=max(b,(s[x]-s[l])*(s[r]-s[x])+go(l,x,a)+go(x,r,c-1-a));return m=b;}
int main(){cin>>n>>k;for(int i=1;i<=n;i++)cin>>s[i],s[i]+=s[i-1];memset(memo,-1,sizeof memo);cout<<go(0,n,k)<<endl;}
'''
R['sculptures'] = HDR + r'''
int main(){int n,a,b;scanf("%d %d %d",&n,&a,&b);vector<ll>s(n+1,0);for(int i=1;i<=n;i++){scanf("%lld",&s[i]);s[i]+=s[i-1];}ll ans=0;for(int bit=42;bit>=0;bit--){ll allow=ans|((1LL<<bit)-1);bool ok=false;
if(a==1){vector<int>d(n+1,1e9);d[0]=0;for(int i=1;i<=n;i++)for(int j=0;j<i;j++)if(d[j]+1<d[i]&&((s[i]-s[j])|allow)==allow)d[i]=d[j]+1;ok=d[n]<=b;}
else{vector<vector<char>>d(n+1,vector<char>(b+1,0));d[0][0]=1;for(int i=1;i<=n;i++)for(int j=0;j<i;j++)if(((s[i]-s[j])|allow)==allow)for(int k=0;k<b;k++)if(d[j][k])d[i][k+1]=1;for(int k=a;k<=b;k++)ok|=d[n][k];}
if(!ok)ans|=1LL<<bit;}printf("%lld\n",ans);}
'''
B['sculptures'] = HDR + r'''
int main(){int n,a,b;cin>>n>>a>>b;vector<ll>y(n);for(auto&x:y)cin>>x;ll best=4e18;for(int m=0;m<(1<<(n-1));m++){int g=__builtin_popcount(m)+1;if(g<a||g>b)continue;ll o=0,c=0;for(int i=0;i<n;i++){c+=y[i];if(i==n-1||(m>>i&1))o|=c,c=0;}best=min(best,o);}cout<<best<<endl;}
'''
R['rivers'] = HDR + r'''
int n,K;vector<int>g[105];ll w[105],D[105];int par_[105];const ll INF=1e18;vector<int>path;ll f[105][105][55];// f[v][depth index of nearest open ancestor][k mills used inside subtree of v]
void go(int v){path.push_back(v);for(int c:g[v])go(c);int m=path.size();for(int ai=0;ai<m;ai++){int a=path[ai];if(a==v&&v!=0)continue;vector<ll>best(K+1,INF);
 for(int open=(v==0);open<2;open++){if(open==0||v==0||open==1){vector<ll>d(K+1,INF);int use=(open&&v!=0);if(use>K)continue;d[use]=open?0:w[v]*(D[v]-D[a]);for(int c:g[v]){vector<ll>e(K+1,INF);for(int i=0;i<=K;i++)if(d[i]<INF)for(int j=0;i+j<=K;j++){ll x=f[c][open?m-1:ai][j];if(x<INF)e[i+j]=min(e[i+j],d[i]+x);}d=e;}for(int i=0;i<=K;i++)best[i]=min(best[i],d[i]);}}
 for(int i=0;i<=K;i++)f[v][ai][i]=best[i];}path.pop_back();}
void dd(int v){for(int c:g[v]){D[c]+=D[v];dd(c);}}
int main(){scanf("%d %d",&n,&K);for(int i=1;i<=n;i++){int p;scanf("%lld %d %lld",&w[i],&p,&D[i]);g[p].push_back(i);}dd(0);go(0);ll r=INF;for(int i=0;i<=K;i++)r=min(r,f[0][0][i]);printf("%lld\n",r);}
'''
B['rivers'] = HDR + r'''
int main(){int n,k;cin>>n>>k;vector<ll>w(n+1),p(n+1),d(n+1);for(int i=1;i<=n;i++)cin>>w[i]>>p[i]>>d[i];ll best=1e18;for(int m=0;m<(1<<n);m++)if(__builtin_popcount(m)<=k){ll s=0;for(int i=1;i<=n;i++){int u=i;while(u&&!(m>>(u-1)&1)){s+=w[i]*d[u];u=p[u];}}best=min(best,s);}cout<<best<<endl;}
'''
R['sails'] = HDR + r'''
const int N=100005;ll t[N+2];void up(int i,ll v){for(;i<=N;i+=i&-i)t[i]+=v;}void add(int l,int r,ll v){if(l>r)return;up(l,v);up(r+1,-v);}ll get(int i){ll s=0;for(;i>0;i-=i&-i)s+=t[i];return s;}
int main(){int n;scanf("%d",&n);vector<pair<int,int>>a(n);for(auto&x:a)scanf("%d %d",&x.first,&x.second);sort(a.begin(),a.end());for(auto&x:a){int H=x.first,K=x.second;ll v=get(H-K+1);int lo=1,hi=H;while(lo<hi){int m=(lo+hi)/2;if(get(m)<=v)hi=m;else lo=m+1;}int l=lo;lo=1;hi=H;while(lo<hi){int m=(lo+hi+1)/2;if(get(m)>=v)lo=m;else hi=m-1;}int r=lo;add(r+1,H,1);int rem=K-(H-r);add(l,l+rem-1,1);}
ll s=0;for(int i=1;i<N;i++){ll c=get(i);s+=c*(c-1)/2;}printf("%lld\n",s);}
'''
B['sails'] = HDR + r'''
int n,h[6],k[6],c[8];int best=1e9;void go(int i){if(i==n){int s=0;for(int j=0;j<8;j++)s+=c[j]*(c[j]-1)/2;best=min(best,s);return;}for(int m=0;m<(1<<h[i]);m++)if(__builtin_popcount(m)==k[i]){for(int j=0;j<h[i];j++)c[j]+=m>>j&1;go(i+1);for(int j=0;j<h[i];j++)c[j]-=m>>j&1;}}
int main(){cin>>n;for(int i=0;i<n;i++)cin>>h[i]>>k[i];go(0);cout<<best<<endl;}
'''
R['mecho'] = HDR + r'''
int n,S;vector<string>g;int dx[]={1,-1,0,0},dy[]={0,0,1,-1};
int main(){cin>>n>>S;g.resize(n);for(auto&r:g)cin>>r;const int INF=1e9;vector<vector<int>>b(n,vector<int>(n,INF));queue<pair<int,int>>q;pair<int,int>M,D;for(int i=0;i<n;i++)for(int j=0;j<n;j++){if(g[i][j]=='H')b[i][j]=0,q.push({i,j});if(g[i][j]=='M')M={i,j};if(g[i][j]=='D')D={i,j};}
while(!q.empty()){auto[x,y]=q.front();q.pop();for(int d=0;d<4;d++){int u=x+dx[d],v=y+dy[d];if(u<0||v<0||u>=n||v>=n||b[u][v]<INF||(g[u][v]!='G'&&g[u][v]!='M'))continue;b[u][v]=b[x][y]+1;q.push({u,v});}}
auto ok=[&](int w){if(w>=b[M.first][M.second])return false;vector<vector<int>>t(n,vector<int>(n,-1));queue<pair<int,int>>q;q.push(M);t[M.first][M.second]=0;while(!q.empty()){auto[x,y]=q.front();q.pop();for(int d=0;d<4;d++){int u=x+dx[d],v=y+dy[d];if(u<0||v<0||u>=n||v>=n||t[u][v]>=0)continue;if(g[u][v]=='D')return true;if(g[u][v]!='G')continue;int c=t[x][y]+1;if(w+c/S>=b[u][v])continue;t[u][v]=c;q.push({u,v});}}return false;};
int lo=-1,hi=n*n;while(lo<hi){int m=(lo+hi+1)/2;if(ok(m))lo=m;else hi=m-1;}cout<<lo<<endl;}
'''
B['mecho'] = HDR + r'''
int main(){int n,S;cin>>n>>S;vector<string>g(n);for(auto&r:g)cin>>r;typedef vector<vector<char>>V;auto grow=[&](const V&s,auto can){V r=s;int dx[]={1,-1,0,0},dy[]={0,0,1,-1};for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(s[i][j])for(int d=0;d<4;d++){int u=i+dx[d],v=j+dy[d];if(u>=0&&v>=0&&u<n&&v<n&&can(u,v))r[u][v]=1;}return r;};
int best=-1;for(int w=0;w<=n*n;w++){V bee(n,vector<char>(n,0)),me=bee;for(int i=0;i<n;i++)for(int j=0;j<n;j++){bee[i][j]=g[i][j]=='H';me[i][j]=g[i][j]=='M';}bool home=false,alive=true;for(int t=0;t<=3*n*n&&alive&&!home;t++){if(t>=w)for(int k=0;k<S;k++)me=grow(me,[&](int u,int v){return g[u][v]!='T'&&g[u][v]!='H'&&!bee[u][v];});
bee=grow(bee,[&](int u,int v){return g[u][v]=='G'||g[u][v]=='M';});alive=false;for(int i=0;i<n;i++)for(int j=0;j<n;j++){if(me[i][j]&&g[i][j]=='D')home=true;if(bee[i][j])me[i][j]=0;alive|=me[i][j];}}if(home)best=w;}cout<<best<<endl;}
'''
NEW = [k for k in R if k not in _old]
