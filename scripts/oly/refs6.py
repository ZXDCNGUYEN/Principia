# Batch 5: VOI 2025 and VOI 2024. R = reference solutions, B = brute force.
H = '#include <bits/stdc++.h>\nusing namespace std;typedef long long ll;typedef unsigned long long ull;\n'
R, B = {}, {}
R['voi25ship'] = H + r'''
int n,k;vector<int>g[200005];int up[18][200005],mx[18][200005],dep[200005];ll w[200005],best[200005];
int main(){scanf("%d",&n);for(int i=1;i<=n;i++)scanf("%lld",w+i);for(int i=1,a,b;i<n;i++)scanf("%d%d",&a,&b),g[a].push_back(b),g[b].push_back(a);
vector<int>q={1};up[0][1]=1;for(size_t h=0;h<q.size();h++){int u=q[h];mx[0][u]=max(w[u],w[up[0][u]]);for(int v:g[u])if(v!=up[0][u])up[0][v]=u,dep[v]=dep[u]+1,q.push_back(v);}
for(int j=1;j<18;j++)for(int i=1;i<=n;i++)up[j][i]=up[j-1][up[j-1][i]],mx[j][i]=max(mx[j-1][i],mx[j-1][up[j-1][i]]);
auto get=[&](int a,int b){ll r=max(w[a],w[b]);if(dep[a]<dep[b])swap(a,b);for(int j=17;j>=0;j--)if(dep[a]-(1<<j)>=dep[b])r=max(r,(ll)mx[j][a]),a=up[j][a];
if(a==b)return max(r,w[a]);for(int j=17;j>=0;j--)if(up[j][a]!=up[j][b])r=max({r,(ll)mx[j][a],(ll)mx[j][b]}),a=up[j][a],b=up[j][b];return max({r,(ll)mx[0][a],(ll)mx[0][b]});};
fill(best,best+n+1,-1);best[1]=0;scanf("%d",&k);while(k--){int u,v;scanf("%d%d",&u,&v);if(best[u]>=0)best[v]=max(best[v],best[u]+get(u,v));}
printf("%lld\n",*max_element(best+1,best+n+1));}
'''
B['voi25ship'] = H + r'''
int n,k;ll w[50];vector<int>g[50];int U[50],V[50];
bool path(int u,int t,int p,ll&m){if(u==t){m=max(m,w[u]);return 1;}for(int v:g[u])if(v!=p&&path(v,t,u,m)){m=max(m,w[u]);return 1;}return 0;}
int main(){cin>>n;for(int i=1;i<=n;i++)cin>>w[i];for(int i=1,a,b;i<n;i++)cin>>a>>b,g[a].push_back(b),g[b].push_back(a);cin>>k;for(int i=0;i<k;i++)cin>>U[i]>>V[i];
ll r=0;for(int m=0;m<1<<k;m++){int at=1;ll s=0;bool ok=1;for(int i=0;i<k&&ok;i++)if(m>>i&1){if(at!=U[i])ok=0;else{ll x=0;path(U[i],V[i],0,x);s+=x;at=V[i];}}if(ok)r=max(r,s);}cout<<r;}
'''
R['voi25robot'] = H + r'''
int main(){ll n;int k;scanf("%lld%d",&n,&k);vector<ll>l,r;ll at=0;for(int i=0;i<k;i++){ll a,b;scanf("%lld%lld",&a,&b);if(a>at)l.push_back(at),r.push_back(a);at=b;}if(at<n)l.push_back(at),r.push_back(n);
int m=l.size();ll G=0;for(int i=0;i<m;i++)G+=r[i]-l[i];vector<unsigned>e;vector<pair<ll,int>>p;for(int i=0;i<m;i++)p.push_back({l[i],1}),p.push_back({r[i],-1});
for(size_t i=0;i<p.size();i++)for(size_t j=0;j<i;j++){ll d=2*(p[i].first-p[j].first);if(d>n)continue;e.push_back(unsigned(d)<<1|(p[i].second*p[j].second<0));}
sort(e.begin(),e.end());ll F=2*G,s=-m,x=0,best=2*G-m;for(unsigned v:e){ll d=v>>1;F+=s*(d-x);x=d;if(d>=1)best=min(best,F);s+=(v&1)?1:-1;}F+=s*(n-x);best=min(best,F);printf("%lld\n",4*G-best);}
'''
B['voi25robot'] = H + r'''
int main(){int n,k;cin>>n>>k;vector<int>bad(n+1);while(k--){int a,b;cin>>a>>b;for(int i=a;i<b;i++)bad[i]=1;}int r=0;
auto see=[&](int u,int c){double v=c+.5,m=(u+v)/2;return m>0&&m<n&&!bad[(int)m];};
for(int a=0;a<=n;a++)for(int b=a+1;b<=n;b++){int s=0;for(int c=-n-1;c<=2*n;c++)s+=see(a,c)||see(b,c);r=max(r,s);}cout<<r;}
'''
R['voi25pnum'] = H + r'''
const ll P=1e9+7;const int M=1001;typedef unsigned u;
u N[M][10],BB[M][10],CC[M][10],A[M][10][16],D[M][10][16],E[M][10][16][16];int k;ll tot[M+1];
bool bad(int a,int b){return (a+b)%5==0;}
ll ev(int m,int c,const int*cnt,int cur,ll w){ull a=0,d=0,e=0;for(int v=0;v<16;v++)if(cnt[v]){a+=(ull)cnt[v]*A[m][c][v^cur];d+=(ull)cnt[v]*D[m][c][v^cur];}a%=P;d%=P;
if(k==1)return (w*N[m][c]+a+BB[m][c])%P;
for(int v=0;v<16;v++)if(cnt[v]){const u*q=E[m][c][v^cur];for(int z=0;z<16;z++)e+=(ull)(cnt[v]*cnt[z])*q[z^cur];}e%=P;
return (w*w%P*N[m][c]+2*w%P*((a+BB[m][c])%P)+e+2*d+CC[m][c])%P;}
ll go(const string&s,bool incl){int n=s.size();ll r=tot[n-1];int cnt[16]={0};cnt[0]=1;int cur=0,last=-1;ll w=0;for(int i=0;i<n;i++){int x=s[i]-'0';for(int d=(i==0);d<x;d++){if(last>=0&&bad(last,d))continue;int c=cur^d;ll nw=w+cnt[c];cnt[c]++;r+=ev(n-1-i,d,cnt,c,nw%P);cnt[c]--;}
if(last>=0&&bad(last,x))return r%P;cur^=x;w+=cnt[cur];cnt[cur]++;last=x;}w%=P;if(incl)r+=k==1?w:w*w%P;return r%P;}
int main(){for(int c=0;c<10;c++)N[0][c]=1;for(int m=1;m<M;m++)for(int c=0;c<10;c++){ull n=0,b=0,cc=0,a[16]={0},dd[16]={0},e[16][16]={{0}};for(int d=0;d<10;d++)if(!bad(c,d)){int q=m-1;n+=N[q][d];b+=(ull)BB[q][d]+A[q][d][0];cc+=(ull)CC[q][d]+2ull*D[q][d][0]+E[q][d][0][0];
for(int v=0;v<16;v++){a[v]+=A[q][d][v^d];dd[v]+=(ull)D[q][d][v^d]+E[q][d][v^d][0];for(int z=0;z<16;z++)e[v][z]+=E[q][d][v^d][z^d];}
a[d]+=N[q][d];dd[d]+=(ull)BB[q][d]+A[q][d][0];for(int z=0;z<16;z++)e[d][z]+=A[q][d][z^d],e[z][d]+=A[q][d][z^d];e[d][d]+=N[q][d];}
N[m][c]=n%P;BB[m][c]=b%P;CC[m][c]=cc%P;for(int v=0;v<16;v++){A[m][c][v]=a[v]%P;D[m][c][v]=dd[v]%P;for(int z=0;z<16;z++)E[m][c][v][z]=e[v][z]%P;}}
int T;cin>>k>>T;for(int l=1;l<=1000;l++){ll s=0;for(int d=1;d<10;d++){int cnt[16]={0};cnt[0]=1;cnt[d]=1;s+=ev(l-1,d,cnt,d,0);}tot[l]=(tot[l-1]+s)%P;}
while(T--){string l,h;cin>>l>>h;printf("%lld\n",(go(h,1)-go(l,0)+P)%P);}}
'''
B['voi25pnum'] = H + r'''
int main(){int k,T;cin>>k>>T;while(T--){ll l,h,r=0;cin>>l>>h;for(ll x=l;x<=h;x++){string s=to_string(x);ll w=0;for(size_t i=0;i<s.size();i++){int y=0;for(size_t j=i;j<s.size();j++)y^=s[j]-'0',w+=y==0;}for(size_t i=1;i<s.size();i++)if((s[i]+s[i-1]-96)%5==0)w=0;r+=k==1?w:w*w;}cout<<r%1000000007<<"\n";}}
'''
R['voi25cycle'] = H + r'''
vector<ll> f(int n,const vector<int>&p){int m=p.size();vector<int>F(n),c(n);for(int x:p)c[x]++;int s=0;for(int e=0;e<n;e++){s+=c[e]-(e<m);F[e]=s;}
int O=2*n+5;vector<int>ha(5*n+10),hb(5*n+10);int off=0;vector<ll>r(n);for(int e=0;e<n;e++)(e<m?ha:hb)[F[e]+O]++;
int C=-n-1;ll S=0;int la=0,lb=0;for(int x:F)S+=x-C;
auto A=[&](int v)->int&{return ha[v-off+O];};
for(int t=0;t<n;t++){while(1){int le=la+A(C)+lb+hb[C+O];if(2*le<n)S+=2*le-n,la+=A(C),lb+=hb[C+O],C++;else break;}
r[t]=S;S+=m-2*la;la-=A(C-1);off++;int v=F[t]+off;A(v)--;la-=v<C;hb[v+O]++;lb+=v<C;F[t]=v;int e=(t+m)%n;v=F[e];hb[v+O]--;lb-=v<C;A(v)++;la+=v<C;F[e]=v-off;}return r;}
int main(){int T;scanf("%d",&T);while(T--){int n,m,l;scanf("%d%d%d",&n,&m,&l);vector<int>p(m),q(l);for(int&x:p)scanf("%d",&x),x--;for(int&x:q)scanf("%d",&x),x--;
auto a=f(n,p),b=f(n,q);int w=n-m-l+1;deque<int>d;ll best=4e18;for(int i=0;i<2*n+w;i++){while(d.size()&&b[d.back()%n]>=b[i%n])d.pop_back();d.push_back(i);while(d.front()<=i-w)d.pop_front();int s=i-w+1-m;if(i>=w-1)best=min(best,a[((s%n)+n)%n]+b[d.front()%n]);}printf("%lld\n",best);}}
'''
B['voi25cycle'] = H + r'''
int n;ll as(const vector<int>&p,int s){int m=p.size();vector<ll>f(1<<m,1e18);f[0]=0;for(int k=0;k<(1<<m)-1;k++){int i=__builtin_popcount(k);for(int j=0;j<m;j++)if(!(k>>j&1)){int d=abs(p[i]-1-(s+j)%n);f[k|1<<j]=min(f[k|1<<j],f[k]+min(d,n-d));}}return f.back();}
int main(){int T;cin>>T;while(T--){int m,l;cin>>n>>m>>l;vector<int>p(m),q(l);for(int&x:p)cin>>x;for(int&x:q)cin>>x;ll r=1e18;for(int s=0;s<n;s++)for(int t=0;t<n;t++){vector<int>u(n);bool ok=1;for(int i=0;i<m;i++)u[(s+i)%n]++;for(int i=0;i<l;i++)if(u[(t+i)%n]++)ok=0;if(ok)r=min(r,as(p,s)+as(q,t));}cout<<r<<"\n";}}
'''
R['voi25seq'] = H + r'''
const int M=1600005;int L[M],Rr[M],p[M],c;unsigned pr[M];ll st[M],ln[M],sz[M],su[M];mt19937 rg(7);
ll sm(ll a,ll n){return n*(2*a+n-1)/2;}
void pull(int x){sz[x]=sz[L[x]]+sz[Rr[x]]+ln[x];su[x]=su[L[x]]+su[Rr[x]]+sm(st[x],ln[x]);if(L[x])p[L[x]]=x;if(Rr[x])p[Rr[x]]=x;p[x]=0;}
map<ll,int>where;
int mk(ll a,ll n){int x=++c;pr[x]=rg();st[x]=a;ln[x]=n;L[x]=Rr[x]=0;where[a]=x;pull(x);return x;}
int mg(int a,int b){if(!a||!b)return a|b;if(pr[a]>pr[b]){Rr[a]=mg(Rr[a],b);pull(a);return a;}L[b]=mg(a,L[b]);pull(b);return b;}
void sp(int t,ll k,int&a,int&b){if(!t){a=b=0;return;}if(k<=sz[L[t]]){int y;sp(L[t],k,a,y);L[t]=y;pull(t);b=t;p[a]=0;}
else if(k>=sz[L[t]]+ln[t]){int y;sp(Rr[t],k-sz[L[t]]-ln[t],y,b);Rr[t]=y;pull(t);a=t;p[b]=0;}
else{ll d=k-sz[L[t]];int r=Rr[t];int z=mk(st[t]+d,ln[t]-d);ln[t]=d;Rr[t]=0;pull(t);a=t;b=mg(z,r);p[a]=p[b]=0;}}
ll pos(ll v){int x=prev(where.upper_bound(v))->second;ll r=sz[L[x]]+v-st[x]+1;while(p[x]){if(Rr[p[x]]==x)r+=sz[L[p[x]]]+ln[p[x]];x=p[x];}return r;}
ll pre(int t,ll k){ll r=0;while(t&&k>0){if(k<=sz[L[t]]){t=L[t];continue;}r+=su[L[t]];k-=sz[L[t]];if(k<=ln[t])return r+sm(st[t],k);r+=sm(st[t],ln[t]);k-=ln[t];t=Rr[t];}return r;}
int main(){int q;scanf("%d",&q);int root=mk(0,1);ll nx=1;while(q--){int t;ll x,y;scanf("%d%lld%lld",&t,&x,&y);int a,b,d;if(t==1){sp(root,pos(x),a,b);root=mg(mg(a,mk(nx,y)),b);nx+=y;}else if(t==2){ll o=pos(x);sp(root,o,a,b);sp(b,y,d,b);root=mg(a,b);}else printf("%lld\n",pre(root,y)-pre(root,x-1));p[root]=0;}}
'''
B['voi25seq'] = H + r'''
int main(){int q;cin>>q;vector<ll>b={0};ll nx=1;while(q--){ll t,x,y;cin>>t>>x>>y;if(t==3){ll s=0;for(ll i=x-1;i<y;i++)s+=b[i];cout<<s<<"\n";continue;}auto it=find(b.begin(),b.end(),x)+1;if(t==1){vector<ll>v;while(y--)v.push_back(nx++);b.insert(it,v.begin(),v.end());}else b.erase(it,it+y);}}
'''
R['voi25encode'] = H + r'''
const ll P=1e9+7;ll fc[1000005],iv[1000005];int n,k,q,a[500005],p[500005];
ll pw(ll b,ll e){ll r=1;for(;e;e/=2,b=b*b%P)if(e&1)r=r*b%P;return r;}
int st(int i){return i>=1&&i<n&&p[a[i]-1]>p[a[i+1]-1];}
int main(){scanf("%d%d%d",&n,&k,&q);fc[0]=1;for(int i=1;i<=n+k;i++)fc[i]=fc[i-1]*i%P;iv[n+k]=pw(fc[n+k],P-2);for(int i=n+k;i;i--)iv[i-1]=iv[i]*i%P;
for(int i=1;i<=n;i++)scanf("%d",a+i),p[a[i]]=i;int d=0;for(int i=1;i<n;i++)d+=st(i);
auto pr=[&]{int t=n+k-1-d;printf("%lld\n",t<n?0:fc[t]*iv[n]%P*iv[t-n]%P);};pr();
while(q--){int i,j;scanf("%d%d",&i,&j);vector<int>s;auto ad=[&](int x){s.push_back(x-1);s.push_back(x);};ad(i);ad(j);for(int x:{a[i],a[j]})if(x<n)ad(p[x+1]);
int u=a[i]+1,v=a[j]+1;(void)u;(void)v;sort(s.begin(),s.end());s.erase(unique(s.begin(),s.end()),s.end());
vector<int>s2=s;for(int x:s)d-=st(x);swap(a[i],a[j]);p[a[i]]=i;p[a[j]]=j;for(int x:s2)d+=st(x);pr();}}
'''
B['voi25encode'] = H + r'''
int main(){int n,k,q;cin>>n>>k>>q;vector<int>a(n);for(int&x:a)cin>>x;map<vector<int>,int>c;vector<int>s(n,1);while(1){vector<int>l(n);iota(l.begin(),l.end(),1);sort(l.begin(),l.end(),[&](int x,int y){return vector<int>(s.end()-x,s.end())<vector<int>(s.end()-y,s.end());});c[l]++;int i=0;while(i<n&&s[i]==k)s[i++]=1;if(i==n)break;s[i]++;}
cout<<c[a]<<"\n";while(q--){int i,j;cin>>i>>j;swap(a[i-1],a[j-1]);cout<<c[a]<<"\n";}}
'''
R['voi24three'] = H + r'''
typedef pair<ll,int> pi;
void solve(const vector<vector<pair<int,ll>>>&row,const vector<vector<pair<int,ll>>>&col,const vector<ll>&A,const vector<ll>&C,vector<ll>&best){int n=row.size(),m=col.size();
auto ord=[](const vector<ll>&v){vector<int>o(v.size());iota(o.begin(),o.end(),0);sort(o.begin(),o.end(),[&](int a,int b){return v[a]>v[b];});return o;};
auto oa=ord(A),oc=ord(C);vector<pi>g1(m),g2(m);vector<int>mk(max(n,m),-1);
for(int c=0;c<m;c++){vector<pi>t;for(auto&x:col[c])mk[x.first]=c,t.push_back({A[x.first]-x.second,x.first});int k=0;for(int r:oa)if(mk[r]!=c){t.push_back({A[r],r});if(++k==2)break;}partial_sort(t.begin(),t.begin()+2,t.end(),greater<pi>());g1[c]=t[0];g2[c]=t[1];}
vector<ll>H(m);vector<vector<int>>own(n);for(int c=0;c<m;c++)H[c]=C[c]+g1[c].first,own[g1[c].second].push_back(c);auto oh=ord(H);fill(mk.begin(),mk.end(),-1);
for(int r=0;r<n;r++){ll b=0;int k=0;for(int x:oa)if(x!=r){b+=A[x];if(++k==2)break;}
vector<ll>t;for(auto&x:row[r])mk[x.first]=r,t.push_back(C[x.first]-x.second);k=0;for(int c:oc)if(mk[c]!=r){t.push_back(C[c]);if(++k==2)break;}partial_sort(t.begin(),t.begin()+2,t.end(),greater<ll>());b=max(b,t[0]+t[1]);
for(auto&x:row[r]){int c=x.first;b=max(b,C[c]-x.second+(g1[c].second==r?g2[c]:g1[c]).first);}
for(int c:own[r])if(mk[c]!=r)b=max(b,C[c]+g2[c].first);
for(int c:oh)if(mk[c]!=r&&g1[c].second!=r){b=max(b,H[c]);break;}
best[r]=A[r]+b;}}
int main(){int T;scanf("%d",&T);while(T--){int n,m,q;scanf("%d%d%d",&n,&m,&q);vector<int>r(m),c(m);vector<ll>w(m);for(int i=0;i<m;i++)scanf("%d%d%lld",&r[i],&c[i],&w[i]);
auto cp=[&](vector<int>v,vector<int>&x){sort(v.begin(),v.end());v.erase(unique(v.begin(),v.end()),v.end());for(int&y:x)y=lower_bound(v.begin(),v.end(),y)-v.begin();return (int)v.size()+3;};int a=cp(r,r),b=cp(c,c);
vector<vector<pair<int,ll>>>row(a),col(b);vector<ll>A(a),C(b);for(int i=0;i<m;i++)row[r[i]].push_back({c[i],w[i]}),col[c[i]].push_back({r[i],w[i]}),A[r[i]]+=w[i],C[c[i]]+=w[i];
vector<ll>x(a),y(b);solve(row,col,A,C,x);solve(col,row,C,A,y);ll base=max(*max_element(x.begin(),x.end()),*max_element(y.begin(),y.end()));printf("%lld\n",base);while(q--){int t;ll d;scanf("%d%lld",&t,&d);t--;printf("%lld\n",max(base,d+max(x[r[t]],y[c[t]])));}}}
'''
B['voi24three'] = H + r'''
int main(){int T;cin>>T;while(T--){int n,m,q;cin>>n>>m>>q;vector<int>r(m),c(m);vector<ll>w(m);for(int i=0;i<m;i++)cin>>r[i]>>c[i]>>w[i];auto f=[&]{ll b=0;for(int x=1;x<=2*n;x++)for(int y=1;y<x;y++)for(int z=1;z<y;z++){ll s=0;for(int i=0;i<m;i++){bool k=0;for(int l:{x,y,z})k|=l==r[i]||l==c[i]+n;if(k)s+=w[i];}b=max(b,s);}return b;};
cout<<f()<<"\n";while(q--){ll t,d;cin>>t>>d;w[t-1]+=d;cout<<f()<<"\n";w[t-1]-=d;}}}
'''
R['voi24rank'] = H + r'''
int main(){int n,m,p;scanf("%d%d%d",&n,&m,&p);vector<vector<pair<int,int>>>g(n+1);vector<int>u(m+1),v(m+1);for(int i=1,w;i<=m;i++)scanf("%d%d%d",&u[i],&v[i],&w),g[u[i]].push_back({v[i],w}),g[v[i]].push_back({u[i],w});
auto dj=[&](int s){vector<ll>d(n+1,4e18);priority_queue<pair<ll,int>,vector<pair<ll,int>>,greater<pair<ll,int>>>q;d[s]=0;q.push({0,s});while(q.size()){auto[x,a]=q.top();q.pop();if(x>d[a])continue;for(auto[b,w]:g[a])if(x+w<d[b])d[b]=x+w,q.push({d[b],b});}return d;};
auto A=dj(1),B=dj(2);struct Q{ll a,b;int id,x;};vector<Q>q;vector<int>r(2*p);for(int i=0;i<p;i++){int t,w;scanf("%d%d",&t,&w);int x=u[t],y=v[t];for(int k=0;k<2;k++,swap(x,y))q.push_back({min(A[x],A[y]+w),min(B[x],B[y]+w),2*i+k,x});}
vector<ll>s(B.begin()+1,B.end());sort(s.begin(),s.end());vector<int>o(n),f(n+2);iota(o.begin(),o.end(),1);sort(o.begin(),o.end(),[&](int a,int b){return A[a]<A[b];});sort(q.begin(),q.end(),[](const Q&a,const Q&b){return a.a<b.a;});
size_t j=0;for(auto&z:q){while(j<o.size()&&A[o[j]]<=z.a){for(int i=lower_bound(s.begin(),s.end(),B[o[j]])-s.begin()+1;i<=n;i+=i&-i)f[i]++;j++;}int c=0;for(int i=upper_bound(s.begin(),s.end(),z.b)-s.begin();i;i-=i&-i)c+=f[i];if(!(A[z.x]<=z.a&&B[z.x]<=z.b))c++;r[z.id]=c;}
for(int i=0;i<p;i++)printf("%d %d\n",r[2*i],r[2*i+1]);}
'''
B['voi24rank'] = H + r'''
int main(){int n,m,p;cin>>n>>m>>p;vector<array<ll,3>>e(m);for(auto&x:e)cin>>x[0]>>x[1]>>x[2];while(p--){ll t,w;cin>>t>>w;auto f=e;f[t-1][2]=w;vector<vector<ll>>d(n+1,vector<ll>(n+1,1e15));for(int i=1;i<=n;i++)d[i][i]=0;for(auto&x:f)d[x[0]][x[1]]=d[x[1]][x[0]]=min(d[x[0]][x[1]],x[2]);for(int k=1;k<=n;k++)for(int i=1;i<=n;i++)for(int j=1;j<=n;j++)d[i][j]=min(d[i][j],d[i][k]+d[k][j]);
for(int z=0;z<2;z++){int x=e[t-1][z],c=0;for(int y=1;y<=n;y++)c+=d[y][1]<=d[x][1]&&d[y][2]<=d[x][2];cout<<c<<" \n"[z];}}}
'''
R['voi24buy'] = H + r'''
const ll P=998244353;const int M=200005;int n,K,q,a[M],par[M],sz[M],hv[M],top_[M],in[M],tim;ll cc[25];vector<int>g[M];unsigned S[21][M],Z[21][M],lt[21][M];
void ad(unsigned*f,int i,ll v){v%=P;if(v<0)v+=P;for(;i<=n;i+=i&-i)f[i]=(f[i]+v)%P;}ll ge(unsigned*f,int i){ll r=0;for(;i>0;i-=i&-i)r+=f[i];return r%P;}
ll self_(int x){ll r=(ll)n*(n-1)/2;auto c=[](ll t){return t*(t-1)/2;};r-=c(n-sz[x]);for(int y:g[x])if(y!=par[x])r-=c(sz[y]);return r%P;}ll sf[M];
ll other(int k,int x){auto sub=[&](int v){return ge(S[k],in[v]+sz[v]-1)-ge(S[k],in[v]-1);};ll des=sub(x);ll r=lt[k][x];if(hv[x])r+=(n-sz[hv[x]])*((sub(hv[x])+P)%P)%P;
ll an=0;for(int v=x;;){int t=top_[v];an+=ge(Z[k],in[v]-1)-ge(Z[k],in[t]-1);v=par[t];if(!v)break;if(a[v]==k)an+=n-sz[t];}
an=(an%P+P)%P;return ((r+an*sz[x])%P+P)%P;}
unsigned AS[21][M];
ll ancs(int k,int x){return ge(AS[k],in[x]);}
void tog(int k,int x,int s){ad(S[k],in[x],s*(ll)sz[x]);if(hv[x])ad(Z[k],in[x],s*(ll)(n-sz[hv[x]]));if(sz[x]>1){ad(AS[k],in[x]+1,s*(ll)sz[x]);ad(AS[k],in[x]+sz[x],-s*(ll)sz[x]);}
int t=top_[x];while(par[t]){int v=par[t];ll d=(ll)(n-sz[t])*sz[x]%P;lt[k][v]=(lt[k][v]+(s>0?d:P-d))%P;t=top_[v];}}
ll delta(int k,int x){/* x not active in k */ll tot=ge(S[k],n),des=ge(S[k],in[x]+sz[x]-1)-ge(S[k],in[x]-1);ll un=((tot-des-ancs(k,x))%P+2*P)%P;return (sf[x]+2*((un*sz[x]+other(k,x))%P))%P*cc[k]%P;}
int main(){scanf("%d%d%d",&n,&K,&q);for(int i=1;i<=n;i++)scanf("%d",a+i);for(int i=1;i<=K;i++)scanf("%lld",cc+i);for(int i=1,x,y;i<n;i++)scanf("%d%d",&x,&y),g[x].push_back(y),g[y].push_back(x);
vector<int>o={1};for(size_t i=0;i<o.size();i++)for(int y:g[o[i]])if(y!=par[o[i]])par[y]=o[i],o.push_back(y);for(int i=n-1;i>=0;i--){int x=o[i];sz[x]++;int p=par[x];sz[p]+=sz[x];if(p&&(!hv[p]||sz[x]>sz[hv[p]]))hv[p]=x;}sz[0]=0;
in[1]=1;top_[1]=1;for(int x:o){int c=in[x]+1;if(hv[x])top_[hv[x]]=top_[x],in[hv[x]]=c,c+=sz[hv[x]];for(int y:g[x])if(y!=par[x]&&y!=hv[x])top_[y]=y,in[y]=c,c+=sz[y];sf[x]=self_(x);}
vector<int>col(a+1,a+n+1);fill(a+1,a+n+1,0);ll r=0;for(int i=1;i<=n;i++){int k=col[i-1];r+=delta(k,i);tog(k,i,1);a[i]=k;}r%=P;printf("%lld\n",r);
while(q--){int x,b;scanf("%d%d",&x,&b);int k=a[x];tog(k,x,-1);a[x]=0;r+=P-delta(k,x);r+=delta(b,x);tog(b,x,1);a[x]=b;r%=P;printf("%lld\n",r);}}
'''
B['voi24buy'] = H + r'''
int n,k,q;int a[50];ll c[50],r;vector<int>g[50];void go(int s,int u,int p,vector<ll>w){w[a[u]]++;if(u>s)for(int i=1;i<=k;i++)r+=c[i]*w[i]*w[i];for(int v:g[u])if(v!=p)go(s,v,u,w);}
int main(){cin>>n>>k>>q;for(int i=1;i<=n;i++)cin>>a[i];for(int i=1;i<=k;i++)cin>>c[i];for(int i=1,x,y;i<n;i++)cin>>x>>y,g[x].push_back(y),g[y].push_back(x);for(int t=0;t<=q;t++){if(t){int x,b;cin>>x>>b;a[x]=b;}r=0;for(int i=1;i<=n;i++)go(i,i,0,vector<ll>(k+1));cout<<r%998244353<<"\n";}}
'''
R['voi24wood'] = H + r'''
ll eg(ll a,ll b,ll&x,ll&y){if(!b){x=1;y=0;return a;}ll u,v,g=eg(b,a%b,u,v);x=v;y=u-a/b*v;return g;}
int main(){int n;ll p,q,C,D;scanf("%d%lld%lld%lld%lld",&n,&p,&q,&C,&D);if(p>q)swap(p,q);ll x,y,g=eg(p,q,x,y);p/=g;q/=g;x=(x%q+q)%q;vector<ll>P(n+1),s(n+1),f(n+1,4e18);vector<char>ok(n+1);ll S=0;for(int i=1;i<=n;i++){ll a;scanf("%lld",&a);S+=a;P[i]=S;}
/* s_i = P_i/g * p^{-1} mod q : fewest short bars, modulo q */for(int i=0;i<=n;i++)if(P[i]%g==0)ok[i]=1,P[i]/=g,s[i]=P[i]%q*x%q;
vector<int>v;f[0]=0;for(int i=0;i<=n;i++)if(ok[i]){for(int j:v){ll a=s[i]-s[j];if(a<0)a+=q;ll d=P[i]-P[j];if(a*p>d)continue;ll c=f[j]+C*((d+a*(q-p))/q);if(c<f[i])f[i]=c;}if(i&&i<n)f[i]-=C+D;if(f[i]<2e18)v.push_back(i);}
printf("%lld\n",f[n]-C+D*(n-1));}
'''
B['voi24wood'] = H + r'''
int main(){int n;ll p,q,C,D;cin>>n>>p>>q>>C>>D;vector<int>a(n);int S=0;for(int&x:a)cin>>x,S+=x;vector<char>e(S+1);int t=0;for(int x:a)e[t+=x]=1;ll best=1e18;
function<void(int,ll)>go=[&](int at,ll c){if(at==S){best=min(best,c);return;}for(ll l:{p,q})if(at+l<=S){ll k=c;for(int z=at+1;z<at+l;z++)if(e[z])k+=D;if(!e[at+l])k+=C;go(at+l,k);}};go(0,0);cout<<best;}
'''
R['voi24net'] = H + r'''
const ll P=998244353;const int M=100005;int n;vector<pair<int,int>>g[M];bool del[M];int sz[M];ll ans[M];
struct T{ll m;int d,v;};
void calc(vector<T>&t,int s){sort(t.begin(),t.end(),[](const T&a,const T&b){return a.m<b.m;});
ll c0=0,c1=0,c2=0;for(auto&x:t){ll d=x.d;c0++;c1+=d;c2+=d*d%P;}c2%=P;c1%=P;ll l0=0,l1=0,l2=0;/* earlier: their m; later: my m */
for(auto&x:t){ll d=x.d%P,dd=d*d%P;c0--;c1=(c1+P-d)%P;c2=(c2+P-dd)%P;ll r=(c0*dd+2*d*c1+c2)%P*(x.m%P)%P;r=(r+l0*dd+2*d%P*l1+l2)%P;ans[x.v]=(ans[x.v]+s*r+P)%P;ll m=x.m%P;l0=(l0+m)%P;l1=(l1+m*d)%P;l2=(l2+m*dd)%P;}}
int main(){scanf("%d",&n);for(int i=1,a,b,w;i<n;i++)scanf("%d%d%d",&a,&b,&w),g[a].push_back({b,w}),g[b].push_back({a,w});
vector<int>st={1};vector<int>par(n+1);while(st.size()){int r=st.back();st.pop_back();vector<int>o={r};par[r]=0;for(size_t i=0;i<o.size();i++){sz[o[i]]=1;for(auto[v,w]:g[o[i]])if(!del[v]&&v!=par[o[i]])par[v]=o[i],o.push_back(v);}for(int i=o.size()-1;i;i--)sz[par[o[i]]]+=sz[o[i]];
int c=r,tot=o.size();while(1){bool mv=0;for(auto[v,w]:g[c])if(!del[v]&&v!=par[c]&&sz[v]*2>tot){c=v;mv=1;break;}if(!mv)break;}
vector<T>all={{(ll)2e9,0,c}};for(auto[v,w]:g[c])if(!del[v]){vector<T>t={{w,1,v}};vector<int>pp={c};for(size_t i=0;i<t.size();i++){T z=t[i];int pz=pp[i];for(auto[y,k]:g[z.v])if(!del[y]&&y!=pz)t.push_back({min(z.m,(ll)k),z.d+1,y}),pp.push_back(z.v);}all.insert(all.end(),t.begin(),t.end());calc(t,-1);}
calc(all,1);del[c]=1;for(auto[v,w]:g[c])if(!del[v])st.push_back(v);}
for(int i=1;i<=n;i++)printf("%lld\n",ans[i]);}
'''
B['voi24net'] = H + r'''
int n;vector<pair<int,int>>g[50];__int128 r;void go(int u,int p,ll m,ll d){if(d)r+=(__int128)m*d*d;for(auto[v,w]:g[u])if(v!=p)go(v,u,min(m,(ll)w),d+1);}
int main(){cin>>n;for(int i=1,a,b,w;i<n;i++)cin>>a>>b>>w,g[a].push_back({b,w}),g[b].push_back({a,w});for(int i=1;i<=n;i++)r=0,go(i,0,1e18,0),cout<<ll(r%998244353)<<"\n";}
'''
R['voi24noel'] = H + r'''
const int M=200005;const ll INF=200000000000000000LL;int n,q,c[M],nx[18][M];
int main(){scanf("%d%d",&n,&q);for(int i=1;i<=n;i++)scanf("%d",c+i);vector<int>last(n+2,n+1);for(int j=0;j<18;j++)nx[j][n+1]=n+1;for(int i=n;i;i--){nx[0][i]=min(nx[0][i+1],last[c[i]]);last[c[i]]=i;}
for(int j=1;j<18;j++)for(int i=1;i<=n;i++)nx[j][i]=nx[j-1][nx[j-1][i]];
while(q--){int l,r;ll x,y;scanf("%d%d%lld%lld",&l,&r,&x,&y);int z=max(l,r-90),p=l,res=0;for(int j=17;j>=0;j--)if(nx[j][p]<=z)p=nx[j][p],res+=1<<j;
/* f[i-z]: ways to cut [i..r], saturated; g: suffix sums */static ll f[100];f[r+1-z]=1;for(int i=r;i>=z;i--){ll s=0;for(int j=i+1;j<=min(nx[0][i],r+1)&&s<INF;j++)s+=f[j-z];f[i-z]=min(s,INF);}
auto step=[&](int i,ll&k){for(int j=min(nx[0][i],r+1);;j--){if(k<=f[j-z])return j;k-=f[j-z];}};
int a=p,b=p;while(a<=r&&b<=r){int u=step(a,x),v=step(b,y);if(u!=v)break;a=b=u;res++;}printf("%d\n",res);}}
'''
B['voi24noel'] = H + r'''
int main(){int n,q;cin>>n>>q;vector<int>c(n+1);for(int i=1;i<=n;i++)cin>>c[i];while(q--){ll l,r,x,y;cin>>l>>r>>x>>y;vector<vector<int>>a;vector<int>s;function<void(int)>go=[&](int i){if(i>r){a.push_back(s);return;}set<int>t;for(int j=i;j<=r&&t.insert(c[j]).second;j++)s.push_back(j-i+1),go(j+1),s.pop_back();};go(l);sort(a.rbegin(),a.rend());auto&u=a[x-1],&v=a[y-1];size_t k=0;while(k<u.size()&&k<v.size()&&u[k]==v[k])k++;cout<<k<<"\n";}}
'''
