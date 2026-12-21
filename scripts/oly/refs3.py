# Batch 2 of the olympiad archive (USACO Silver, more IOI, JOI Final, VOI): C++17 reference and brute solutions.
from refs2 import HDR, R, B

R['moocast'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>x(n),y(n),p(n);for(int i=0;i<n;i++)scanf("%lld %lld %lld",&x[i],&y[i],&p[i]);
int best=0;for(int s=0;s<n;s++){vector<int>vis(n,0);vector<int>st={s};vis[s]=1;int c=1;while(!st.empty()){int u=st.back();st.pop_back();
for(int v=0;v<n;v++)if(!vis[v]&&(x[u]-x[v])*(x[u]-x[v])+(y[u]-y[v])*(y[u]-y[v])<=p[u]*p[u]){vis[v]=1;c++;st.push_back(v);}}best=max(best,c);}printf("%d\n",best);}
'''
B['moocast'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>x(n),y(n),p(n);for(int i=0;i<n;i++)scanf("%lld %lld %lld",&x[i],&y[i],&p[i]);
vector<vector<int>>r(n,vector<int>(n,0));for(int i=0;i<n;i++)for(int j=0;j<n;j++)r[i][j]=(i==j)||((x[i]-x[j])*(x[i]-x[j])+(y[i]-y[j])*(y[i]-y[j])<=p[i]*p[i]);
for(int k=0;k<n;k++)for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(r[i][k]&&r[k][j])r[i][j]=1;int b=0;for(int i=0;i<n;i++){int c=0;for(int j=0;j<n;j++)c+=r[i][j];b=max(b,c);}printf("%d\n",b);}
'''

R['lifeguards'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<pair<ll,int>>ev;vector<ll>alone(n,0);for(int i=0;i<n;i++){ll a,b;scanf("%lld %lld",&a,&b);ev.push_back({a,i+1});ev.push_back({b,-(i+1)});}
sort(ev.begin(),ev.end());set<int>on;ll total=0,prev=0;for(auto&e:ev){ll t=e.first;if(!on.empty()){total+=t-prev;if(on.size()==1)alone[*on.begin()]+=t-prev;}
if(e.second>0)on.insert(e.second-1);else on.erase(-e.second-1);prev=t;}printf("%lld\n",total-*min_element(alone.begin(),alone.end()));}
'''
B['lifeguards'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>a(n),b(n);for(int i=0;i<n;i++)scanf("%lld %lld",&a[i],&b[i]);ll best=0;
for(int f=0;f<n;f++){vector<pair<ll,ll>>v;for(int i=0;i<n;i++)if(i!=f)v.push_back({a[i],b[i]});sort(v.begin(),v.end());ll tot=0,cs=-1,ce=-1;
for(auto&q:v){if(q.first>ce){if(ce>cs)tot+=ce-cs;cs=q.first;ce=q.second;}else ce=max(ce,q.second);}if(ce>cs)tot+=ce-cs;best=max(best,tot);}printf("%lld\n",best);}
'''

R['rental'] = HDR + r'''
int main(){int n,m,r;scanf("%d %d %d",&n,&m,&r);vector<ll>c(n);for(auto&x:c)scanf("%lld",&x);vector<pair<ll,ll>>sh(m);for(auto&s:sh)scanf("%lld %lld",&s.second,&s.first);
vector<ll>rt(r);for(auto&x:rt)scanf("%lld",&x);sort(c.rbegin(),c.rend());sort(sh.rbegin(),sh.rend());sort(rt.rbegin(),rt.rend());
vector<ll>milk(n+1,0);size_t si=0;ll left=si<sh.size()?sh[0].second:0;for(int i=0;i<n;i++){ll g=c[i],v=0;while(g>0&&si<sh.size()){ll t=min(g,left);v+=t*sh[si].first;g-=t;left-=t;if(left==0){si++;if(si<sh.size())left=sh[si].second;}}milk[i+1]=milk[i]+v;}
vector<ll>rent(n+1,0);for(int k=1;k<=n;k++)rent[k]=rent[k-1]+(k<=r?rt[k-1]:0);ll best=0;for(int k=0;k<=n;k++)best=max(best,milk[n-k]+rent[k]);printf("%lld\n",best);}
'''
B['rental'] = HDR + r'''
int main(){int n,m,r;scanf("%d %d %d",&n,&m,&r);vector<ll>c(n);for(auto&x:c)scanf("%lld",&x);vector<pair<ll,ll>>sh(m);for(auto&s:sh)scanf("%lld %lld",&s.second,&s.first);
vector<ll>rt(r);for(auto&x:rt)scanf("%lld",&x);sort(sh.rbegin(),sh.rend());sort(rt.rbegin(),rt.rend());ll best=0;
for(int mask=0;mask<(1<<n);mask++){vector<ll>rented,milked;for(int i=0;i<n;i++)(mask>>i&1?rented:milked).push_back(c[i]);if((int)rented.size()>r)continue;
ll v=0;for(size_t i=0;i<rented.size();i++)v+=rt[i];ll g=0;for(ll x:milked)g+=x;for(auto&s:sh){ll t=min(g,s.second);v+=t*s.first;g-=t;}best=max(best,v);}printf("%lld\n",best);}
'''

R['convention'] = HDR + r'''
int n,m,c;vector<ll>t;bool ok(ll w){int buses=0;int i=0;while(i<n){buses++;int j=i;while(j<n&&j-i<c&&t[j]-t[i]<=w)j++;i=j;}return buses<=m;}
int main(){scanf("%d %d %d",&n,&m,&c);t.resize(n);for(auto&x:t)scanf("%lld",&x);sort(t.begin(),t.end());ll lo=0,hi=2e9;while(lo<hi){ll md=(lo+hi)/2;if(ok(md))hi=md;else lo=md+1;}printf("%lld\n",lo);}
'''
B['convention'] = HDR + r'''
int main(){int n,m,c;scanf("%d %d %d",&n,&m,&c);vector<ll>t(n);for(auto&x:t)scanf("%lld",&x);sort(t.begin(),t.end());const ll INF=4e18;
vector<vector<ll>>f(m+1,vector<ll>(n+1,INF));f[0][0]=0;for(int b=1;b<=m;b++)for(int i=1;i<=n;i++)for(int j=max(0,i-c);j<i;j++)if(f[b-1][j]<INF)f[b][i]=min(f[b][i],max(f[b-1][j],t[i-1]-t[j]));
ll best=INF;for(int b=0;b<=m;b++)best=min(best,f[b][n]);printf("%lld\n",best);}
'''

R['sevens'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<int>first(7,-2);first[0]=-1;int best=0,s=0;for(int i=0;i<n;i++){ll x;scanf("%lld",&x);s=(s+x)%7;if(first[s]==-2)first[s]=i;else best=max(best,i-first[s]);}printf("%d\n",best);}
'''
B['sevens'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>a(n);for(auto&x:a)scanf("%lld",&x);int b=0;for(int i=0;i<n;i++){ll s=0;for(int j=i;j<n;j++){s+=a[j];if(s%7==0)b=max(b,j-i+1);}}printf("%d\n",b);}
'''

R['angry'] = HDR + r'''
int n,k;vector<ll>x;bool ok(ll R){int used=0;int i=0;while(i<n){used++;ll end=x[i]+2*R;while(i<n&&x[i]<=end)i++;}return used<=k;}
int main(){scanf("%d %d",&n,&k);x.resize(n);for(auto&v:x)scanf("%lld",&v);sort(x.begin(),x.end());ll lo=0,hi=1e9;while(lo<hi){ll m=(lo+hi)/2;if(ok(m))hi=m;else lo=m+1;}printf("%lld\n",lo);}
'''
B['angry'] = HDR + r'''
int main(){int n,k;scanf("%d %d",&n,&k);vector<ll>x(n);for(auto&v:x)scanf("%lld",&v);sort(x.begin(),x.end());
for(ll R=0;;R++){const int INF=1e9;vector<int>f(n+1,INF);f[0]=0;for(int i=1;i<=n;i++)for(int j=0;j<i;j++)if(x[i-1]-x[j]<=2*R)f[i]=min(f[i],f[j]+1);if(f[n]<=k){printf("%lld\n",R);return 0;}}}
'''

R['breedcount'] = HDR + r'''
int main(){int n,q;scanf("%d %d",&n,&q);vector<array<int,3>>p(n+1,{0,0,0});for(int i=1;i<=n;i++){int b;scanf("%d",&b);p[i]=p[i-1];p[i][b-1]++;}
string out;char buf[64];while(q--){int a,b;scanf("%d %d",&a,&b);snprintf(buf,64,"%d %d %d\n",p[b][0]-p[a-1][0],p[b][1]-p[a-1][1],p[b][2]-p[a-1][2]);out+=buf;}fputs(out.c_str(),stdout);}
'''
B['breedcount'] = HDR + r'''
int main(){int n,q;scanf("%d %d",&n,&q);vector<int>a(n+1);for(int i=1;i<=n;i++)scanf("%d",&a[i]);while(q--){int l,r;scanf("%d %d",&l,&r);int c[4]={0,0,0,0};for(int i=l;i<=r;i++)c[a[i]]++;printf("%d %d %d\n",c[1],c[2],c[3]);}}
'''

R['helpcross'] = HDR + r'''
int main(){int c,n;scanf("%d %d",&c,&n);vector<ll>t(c);for(auto&x:t)scanf("%lld",&x);vector<pair<ll,ll>>cw(n);for(auto&w:cw)scanf("%lld %lld",&w.first,&w.second);
sort(t.begin(),t.end());sort(cw.begin(),cw.end());priority_queue<ll,vector<ll>,greater<ll>>pq;int j=0,ans=0;for(ll x:t){while(j<n&&cw[j].first<=x)pq.push(cw[j++].second);
while(!pq.empty()&&pq.top()<x)pq.pop();if(!pq.empty()){pq.pop();ans++;}}printf("%d\n",ans);}
'''
B['helpcross'] = HDR + r'''
int c,n;vector<ll>t;vector<pair<ll,ll>>cw;vector<int>mt,vis;bool dfs(int u){for(int v=0;v<n;v++)if(!vis[v]&&cw[v].first<=t[u]&&t[u]<=cw[v].second){vis[v]=1;if(mt[v]<0||dfs(mt[v])){mt[v]=u;return true;}}return false;}
int main(){scanf("%d %d",&c,&n);t.resize(c);for(auto&x:t)scanf("%lld",&x);cw.resize(n);for(auto&w:cw)scanf("%lld %lld",&w.first,&w.second);mt.assign(n,-1);int a=0;for(int u=0;u<c;u++){vis.assign(n,0);if(dfs(u))a++;}printf("%d\n",a);}
'''

R['icyperim'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<string>g(n);char buf[1105];for(int i=0;i<n;i++){scanf("%s",buf);g[i]=buf;}vector<vector<int>>id(n,vector<int>(n,-1));
int bestA=0,bestP=0;int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};int comp=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(g[i][j]=='#'&&id[i][j]<0){int A=0,P=0;vector<pair<int,int>>st={{i,j}};id[i][j]=comp;
while(!st.empty()){auto[x,y]=st.back();st.pop_back();A++;for(int d=0;d<4;d++){int a=x+dx[d],b=y+dy[d];if(a<0||b<0||a>=n||b>=n||g[a][b]!='#'){P++;continue;}if(id[a][b]<0){id[a][b]=comp;st.push_back({a,b});}}}
comp++;if(A>bestA||(A==bestA&&P<bestP)){bestA=A;bestP=P;}}printf("%d %d\n",bestA,bestP);}
'''
B['icyperim'] = HDR + r'''
int n;vector<string>g;vector<int>par;int f(int x){return par[x]==x?x:par[x]=f(par[x]);}
int main(){scanf("%d",&n);g.resize(n);char buf[1105];for(int i=0;i<n;i++){scanf("%s",buf);g[i]=buf;}par.resize(n*n);for(int i=0;i<n*n;i++)par[i]=i;
for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(g[i][j]=='#'){if(i+1<n&&g[i+1][j]=='#')par[f(i*n+j)]=f((i+1)*n+j);if(j+1<n&&g[i][j+1]=='#')par[f(i*n+j)]=f(i*n+j+1);}
map<int,pair<int,int>>m;for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(g[i][j]=='#'){auto&q=m[f(i*n+j)];q.first++;int e=0;if(i==0||g[i-1][j]!='#')e++;if(i==n-1||g[i+1][j]!='#')e++;if(j==0||g[i][j-1]!='#')e++;if(j==n-1||g[i][j+1]!='#')e++;q.second+=e;}
int A=0,P=0;for(auto&kv:m){auto q=kv.second;if(q.first>A||(q.first==A&&q.second<P)){A=q.first;P=q.second;}}printf("%d %d\n",A,P);}
'''

R['outofsorts'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<pair<ll,int>>a(n);for(int i=0;i<n;i++){scanf("%lld",&a[i].first);a[i].second=i;}stable_sort(a.begin(),a.end(),[](auto&x,auto&y){return x.first<y.first;});
int best=0;for(int i=0;i<n;i++)best=max(best,a[i].second-i);printf("%d\n",best+1);}
'''
B['outofsorts'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>a(n);for(auto&x:a)scanf("%lld",&x);int moo=0;bool sorted=false;while(!sorted){sorted=true;moo++;for(int i=0;i+1<n;i++)if(a[i+1]<a[i]){swap(a[i],a[i+1]);sorted=false;}}printf("%d\n",moo);}
'''

R['flowers'] = HDR + r'''
int main(){int F,V;scanf("%d %d",&F,&V);vector<vector<ll>>a(F,vector<ll>(V));for(auto&r:a)for(auto&x:r)scanf("%lld",&x);const ll NEG=-4e18;
vector<vector<ll>>f(F+1,vector<ll>(V+1,NEG));for(int j=0;j<=V;j++)f[0][j]=0;for(int i=1;i<=F;i++)for(int j=i;j<=V;j++)f[i][j]=max(f[i][j-1],f[i-1][j-1]==NEG?NEG:f[i-1][j-1]+a[i-1][j-1]);printf("%lld\n",f[F][V]);}
'''
B['flowers'] = HDR + r'''
int F,V;vector<vector<ll>>a;ll best=-4e18;void go(int i,int j,ll s){if(i==F){best=max(best,s);return;}for(int k=j;k<=V-(F-i);k++)go(i+1,k+1,s+a[i][k]);}
int main(){scanf("%d %d",&F,&V);a.assign(F,vector<ll>(V));for(auto&r:a)for(auto&x:r)scanf("%lld",&x);go(0,0,0);printf("%lld\n",best);}
'''

R['polygon'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<char>op(n);vector<ll>v(n);for(int i=0;i<n;i++){char s[4];scanf("%s %lld",s,&v[i]);op[i]=s[0];}
// edge i (0-based) joins vertex i-1 and i. Removing edge k leaves the chain k, k+1, ..., k+n-1 (vertices), joined by edges k+1..k+n-1.
ll best=LLONG_MIN;vector<int>who;for(int k=0;k<n;k++){vector<ll>w(n);vector<char>e(n);for(int i=0;i<n;i++){w[i]=v[(k+i)%n];e[i]=op[(k+i)%n];}
vector<vector<ll>>mx(n,vector<ll>(n)),mn(n,vector<ll>(n));for(int i=0;i<n;i++)mx[i][i]=mn[i][i]=w[i];for(int len=2;len<=n;len++)for(int i=0;i+len-1<n;i++){int j=i+len-1;ll hi=LLONG_MIN,lo=LLONG_MAX;
for(int s=i;s<j;s++){char o=e[s+1];ll c[4];if(o=='t'){hi=max(hi,mx[i][s]+mx[s+1][j]);lo=min(lo,mn[i][s]+mn[s+1][j]);}else{c[0]=mx[i][s]*mx[s+1][j];c[1]=mx[i][s]*mn[s+1][j];c[2]=mn[i][s]*mx[s+1][j];c[3]=mn[i][s]*mn[s+1][j];for(ll q:c){hi=max(hi,q);lo=min(lo,q);}}}
mx[i][j]=hi;mn[i][j]=lo;}if(mx[0][n-1]>best){best=mx[0][n-1];who.clear();}if(mx[0][n-1]==best)who.push_back(k+1);}
printf("%lld\n",best);for(size_t i=0;i<who.size();i++)printf("%d%c",who[i],i+1<who.size()?' ':'\n');}
'''
B['polygon'] = HDR + r'''
ll bestv;void go(vector<ll>w,vector<char>e){ // chain: w[0..m-1], e[i] joins w[i] and w[i+1]
if(w.size()==1){bestv=max(bestv,w[0]);return;}for(size_t i=0;i+1<w.size();i++){vector<ll>w2;vector<char>e2;for(size_t j=0;j<i;j++)w2.push_back(w[j]);w2.push_back(e[i]=='t'?w[i]+w[i+1]:w[i]*w[i+1]);for(size_t j=i+2;j<w.size();j++)w2.push_back(w[j]);
for(size_t j=0;j<e.size();j++)if(j!=i)e2.push_back(e[j]);go(w2,e2);}}
int main(){int n;scanf("%d",&n);vector<char>op(n);vector<ll>v(n);for(int i=0;i<n;i++){char s[4];scanf("%s %lld",s,&v[i]);op[i]=s[0];}ll best=LLONG_MIN;vector<int>who;
for(int k=0;k<n;k++){vector<ll>w;vector<char>e;for(int i=0;i<n;i++)w.push_back(v[(k+i)%n]);for(int i=1;i<n;i++)e.push_back(op[(k+i)%n]);bestv=LLONG_MIN;go(w,e);if(bestv>best){best=bestv;who.clear();}if(bestv==best)who.push_back(k+1);}
printf("%lld\n",best);for(size_t i=0;i<who.size();i++)printf("%d%c",who[i],i+1<who.size()?' ':'\n');}
'''

R['postoffice'] = HDR + r'''
int main(){int V,P;scanf("%d %d",&V,&P);vector<ll>x(V+1);for(int i=1;i<=V;i++)scanf("%lld",&x[i]);vector<vector<ll>>w(V+2,vector<ll>(V+2,0));
for(int i=1;i<=V;i++)for(int j=i+1;j<=V;j++)w[i][j]=w[i][j-1]+x[j]-x[(i+j)/2];const ll INF=4e18;vector<vector<ll>>f(P+1,vector<ll>(V+1,INF));f[0][0]=0;
for(int p=1;p<=P;p++)for(int i=1;i<=V;i++)for(int k=0;k<i;k++)if(f[p-1][k]<INF)f[p][i]=min(f[p][i],f[p-1][k]+w[k+1][i]);printf("%lld\n",f[P][V]);}
'''
B['postoffice'] = HDR + r'''
int V,P;vector<ll>x;ll best=4e18;void go(int i,vector<int>&ch){if((int)ch.size()==P){ll s=0;for(int a=0;a<V;a++){ll d=4e18;for(int c:ch)d=min(d,llabs(x[a]-x[c]));s+=d;}best=min(best,s);return;}if(i==V)return;ch.push_back(i);go(i+1,ch);ch.pop_back();go(i+1,ch);}
int main(){scanf("%d %d",&V,&P);x.resize(V);for(auto&v:x)scanf("%lld",&v);vector<int>ch;go(0,ch);printf("%lld\n",best);}
'''

R['trail'] = HDR + r'''
int par[205];int f(int x){return par[x]==x?x:par[x]=f(par[x]);}
int main(){int n,w;scanf("%d %d",&n,&w);vector<array<int,3>>E;string out;char buf[32];while(w--){int a,b,c;scanf("%d %d %d",&a,&b,&c);E.push_back({c,a,b});sort(E.begin(),E.end());
for(int i=1;i<=n;i++)par[i]=i;vector<array<int,3>>keep;ll tot=0;for(auto&e:E){int x=f(e[1]),y=f(e[2]);if(x!=y){par[x]=y;keep.push_back(e);tot+=e[0];}}E=keep;
snprintf(buf,32,"%lld\n",(int)keep.size()==n-1?tot:-1LL);out+=buf;}fputs(out.c_str(),stdout);}
'''
B['trail'] = HDR + r'''
int main(){int n,w;scanf("%d %d",&n,&w);vector<array<int,3>>E;while(w--){int a,b,c;scanf("%d %d %d",&a,&b,&c);E.push_back({a,b,c});
// Prim on the full multigraph
const ll INF=4e18;vector<vector<ll>>d(n+1,vector<ll>(n+1,INF));for(auto&e:E){d[e[0]][e[1]]=min(d[e[0]][e[1]],(ll)e[2]);d[e[1]][e[0]]=min(d[e[1]][e[0]],(ll)e[2]);}
vector<ll>key(n+1,INF);vector<int>in(n+1,0);key[1]=0;ll tot=0;bool ok=true;for(int it=0;it<n;it++){int u=-1;for(int v=1;v<=n;v++)if(!in[v]&&(u<0||key[v]<key[u]))u=v;if(key[u]>=INF){ok=false;break;}in[u]=1;tot+=key[u];for(int v=1;v<=n;v++)if(!in[v]&&d[u][v]<key[v])key[v]=d[u][v];}
printf("%lld\n",ok?tot:-1LL);}}
'''

R['phidias'] = HDR + r'''
int main(){int W,H,n;scanf("%d %d %d",&W,&H,&n);vector<vector<int>>f(W+1,vector<int>(H+1));for(int w=0;w<=W;w++)for(int h=0;h<=H;h++)f[w][h]=w*h;
for(int i=0;i<n;i++){int a,b;scanf("%d %d",&a,&b);if(a<=W&&b<=H)f[a][b]=0;}
for(int w=1;w<=W;w++)for(int h=1;h<=H;h++){int b=f[w][h];for(int c=1;c<=w/2;c++)b=min(b,f[c][h]+f[w-c][h]);for(int c=1;c<=h/2;c++)b=min(b,f[w][c]+f[w][h-c]);f[w][h]=b;}printf("%d\n",f[W][H]);}
'''
B['phidias'] = HDR + r'''
int W,H;set<pair<int,int>>S;map<pair<int,int>,int>M;int go(int w,int h){if(!w||!h)return 0;if(S.count({w,h}))return 0;auto k=make_pair(w,h);if(M.count(k))return M[k];int b=w*h;
for(int c=1;c<w;c++)b=min(b,go(c,h)+go(w-c,h));for(int c=1;c<h;c++)b=min(b,go(w,c)+go(w,h-c));return M[k]=b;}
int main(){int n;scanf("%d %d %d",&W,&H,&n);for(int i=0;i<n;i++){int a,b;scanf("%d %d",&a,&b);S.insert({a,b});}printf("%d\n",go(W,H));}
'''

R['mayan'] = HDR + r'''
int idx(char c){return c>='a'&&c<='z'?c-'a':c-'A'+26;}
int main(){int g,s;scanf("%d %d",&g,&s);static char W[4000],T[1100000];scanf("%s %s",W,T);int need[52]={0},have[52]={0};for(int i=0;i<g;i++)need[idx(W[i])]++;
int bad=0;for(int k=0;k<52;k++)if(need[k]!=have[k])bad++;int ans=0;auto upd=[&](int k,int d){if(need[k]==have[k])bad++;have[k]+=d;if(need[k]==have[k])bad--;};
for(int i=0;i<s;i++){upd(idx(T[i]),1);if(i>=g)upd(idx(T[i-g]),-1);if(i>=g-1&&bad==0)ans++;}printf("%d\n",ans);}
'''
B['mayan'] = HDR + r'''
int main(){int g,s;scanf("%d %d",&g,&s);char W[100],T[1000];scanf("%s %s",W,T);string w(W);sort(w.begin(),w.end());int a=0;for(int i=0;i+g<=s;i++){string t(T+i,T+i+g);sort(t.begin(),t.end());if(t==w)a++;}printf("%d\n",a);}
'''

R['garage'] = HDR + r'''
int main(){int n,m;scanf("%d %d",&n,&m);vector<ll>r(n),w(m+1);for(auto&x:r)scanf("%lld",&x);for(int i=1;i<=m;i++)scanf("%lld",&w[i]);vector<int>at(m+1,-1),occ(n,0);deque<int>q;ll rev=0;
auto park=[&](int car){for(int s=0;s<n;s++)if(!occ[s]){occ[s]=car;at[car]=s;rev+=r[s]*w[car];return true;}return false;};
for(int e=0;e<2*m;e++){int x;scanf("%d",&x);if(x>0){if(!park(x))q.push_back(x);}else{int s=at[-x];occ[s]=0;if(!q.empty()){int c=q.front();q.pop_front();park(c);}}}printf("%lld\n",rev);}
'''

R['boxes'] = HDR + r'''
int main(){ll n,k,L;scanf("%lld %lld %lld",&n,&k,&L);vector<ll>p(n);for(auto&x:p)scanf("%lld",&x);sort(p.begin(),p.end());vector<ll>lf(n+1,0),rt(n+2,0);
for(ll i=1;i<=n;i++)lf[i]=(i>k?lf[i-k]:0)+2*p[i-1];for(ll i=n;i>=1;i--)rt[i]=(i+k<=n?rt[i+k]:0)+2*(L-p[i-1]);ll best=LLONG_MAX;
for(ll i=0;i<=n;i++)best=min(best,lf[i]+rt[i+1]);for(ll i=0;i+k<=n;i++)best=min(best,lf[i]+L+rt[i+k+1]);printf("%lld\n",best);}
'''
B['boxes'] = HDR + r'''
int main(){ll n,k,L;scanf("%lld %lld %lld",&n,&k,&L);vector<ll>p(n);for(auto&x:p)scanf("%lld",&x);sort(p.begin(),p.end());vector<ll>f(n+1,LLONG_MAX);f[0]=0;
for(ll i=1;i<=n;i++)for(ll j=max(0LL,i-k);j<i;j++){ll lo=p[j],hi=p[i-1];ll c=min({L,2*hi,2*(L-lo)});f[i]=min(f[i],f[j]+c);}printf("%lld\n",f[n]);}
'''

R['veg4'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>a(n);for(auto&x:a)scanf("%lld",&x);vector<ll>L(n,0),Rr(n,0);for(int i=1;i<n;i++)L[i]=L[i-1]+max(0LL,a[i-1]-a[i]+1);
for(int i=n-2;i>=0;i--)Rr[i]=Rr[i+1]+max(0LL,a[i+1]-a[i]+1);ll best=LLONG_MAX;for(int k=0;k<n;k++)best=min(best,max(L[k],Rr[k]));printf("%lld\n",best);}
'''
B['veg4'] = HDR + r'''
int n;vector<ll>a;ll best=LLONG_MAX;vector<ll>d;const int MX=9;
void go(int i){if(i==n){vector<ll>b(n);for(int j=0;j<n;j++)b[j]=a[j]+d[j];bool ok=false;for(int k=0;k<n&&!ok;k++){bool g=true;for(int j=1;j<=k;j++)if(!(b[j-1]<b[j]))g=false;for(int j=k+1;j<n;j++)if(!(b[j-1]>b[j]))g=false;ok=g;}
if(ok){ll c=0,prev=0;for(int j=0;j<n;j++){if(d[j]>prev)c+=d[j]-prev;prev=d[j];}best=min(best,c);}return;}for(int v=0;v<=MX;v++){d[i]=v;go(i+1);}}
int main(){scanf("%d",&n);a.resize(n);for(auto&x:a)scanf("%lld",&x);d.assign(n,0);go(0);printf("%lld\n",best);}
'''

R['neckties'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<pair<ll,int>>a(n+1);for(int i=0;i<=n;i++){scanf("%lld",&a[i].first);a[i].second=i;}vector<ll>b(n);for(auto&x:b)scanf("%lld",&x);sort(a.begin(),a.end());sort(b.begin(),b.end());
vector<ll>pre(n+2,0),suf(n+2,0);for(int i=0;i<n;i++)pre[i+1]=max(pre[i],max(0LL,a[i].first-b[i]));for(int i=n-1;i>=0;i--)suf[i]=max(suf[i+1],max(0LL,a[i+1].first-b[i]));
vector<ll>ans(n+1);for(int i=0;i<=n;i++)ans[a[i].second]=max(pre[i],suf[i]);for(int i=0;i<=n;i++)printf("%lld%c",ans[i],i<n?' ':'\n');}
'''
B['neckties'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>a(n+1),b(n);for(auto&x:a)scanf("%lld",&x);for(auto&x:b)scanf("%lld",&x);for(int k=0;k<=n;k++){vector<ll>t;for(int i=0;i<=n;i++)if(i!=k)t.push_back(a[i]);
vector<int>pm(n);iota(pm.begin(),pm.end(),0);ll best=LLONG_MAX;do{ll w=0;for(int i=0;i<n;i++)w=max(w,max(0LL,t[i]-b[pm[i]]));best=min(best,w);}while(next_permutation(pm.begin(),pm.end()));printf("%lld%c",best,k<n?' ':'\n');}}
'''

R['seq198'] = HDR + r'''
int main(){int n;scanf("%d",&n);map<ll,int>cnt;for(int i=0;i<n;i++){ll x;scanf("%lld",&x);cnt[x]++;}
// After processing value u, state m: bit j (0..8) = value u-j is kept (bit 0 = u itself).
vector<ll>dp(512,-1),nd(512);dp[0]=0;ll last=LLONG_MIN/4;
for(auto&kv:cnt){ll v=kv.first;ll c=kv.second;ll gap=v-last;fill(nd.begin(),nd.end(),-1);
for(int m=0;m<512;m++)if(dp[m]>=0){int s=gap>=9?0:(int)((m<<gap)&511); // bit j = value v-j kept; bit 0 (v) undecided
if(nd[s]<dp[m])nd[s]=dp[m];bool b9=gap<=9&&(m>>(9-gap)&1); // value v-9 kept
if(!(s>>1&1)&&!(s>>8&1)&&!b9){int t=s|1;if(nd[t]<dp[m]+c)nd[t]=dp[m]+c;}}
dp.swap(nd);last=v;}
ll best=0;for(ll x:dp)best=max(best,x);printf("%lld\n",(ll)n-best);}
'''
B['seq198'] = HDR + r'''
int main(){int n;scanf("%d",&n);map<ll,int>cnt;for(int i=0;i<n;i++){ll x;scanf("%lld",&x);cnt[x]++;}vector<pair<ll,int>>v(cnt.begin(),cnt.end());int k=v.size();ll best=0;
for(int m=0;m<(1<<k);m++){bool ok=true;ll s=0;for(int i=0;i<k&&ok;i++)if(m>>i&1){s+=v[i].second;for(int j=0;j<i;j++)if(m>>j&1){ll d=llabs(v[i].first-v[j].first);if(d==1||d==8||d==9)ok=false;}}if(ok)best=max(best,s);}printf("%lld\n",(ll)n-best);}
'''

R['sgame'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>b(n),c(n);for(auto&x:b)scanf("%lld",&x);for(auto&x:c)scanf("%lld",&x);sort(b.begin(),b.end());sort(c.begin(),c.end());
ll best=LLONG_MAX;int j=n-1;for(int i=0;i<n;i++){while(j>0&&b[i]+c[j]>0)j--; for(int t=max(0,j-1);t<=min(n-1,j+1);t++)best=min(best,llabs(b[i]+c[t]));}printf("%lld\n",best);}
'''
B['sgame'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>b(n),c(n);for(auto&x:b)scanf("%lld",&x);for(auto&x:c)scanf("%lld",&x);ll best=LLONG_MAX;for(ll x:b)for(ll y:c)best=min(best,llabs(x+y));printf("%lld\n",best);}
'''
