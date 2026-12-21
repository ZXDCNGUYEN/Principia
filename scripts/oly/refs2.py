from refs1 import HDR, R, B

R['backup'] = HDR + r'''
int main(){int n,k;scanf("%d %d",&n,&k);vector<ll>x(n);for(auto&v:x)scanf("%lld",&v);int m=n-1;const ll INF=(ll)1e15;
vector<ll>d(m+2,INF);vector<int>L(m+2),R(m+2);vector<char>dead(m+2,0);for(int i=1;i<=m;i++)d[i]=x[i]-x[i-1];for(int i=0;i<=m+1;i++){L[i]=i-1;R[i]=i+1;}
auto gv=[&](int i){return (i<0||i>m+1)?INF:d[i];};
priority_queue<pair<ll,int>,vector<pair<ll,int>>,greater<pair<ll,int>>>pq;for(int i=1;i<=m;i++)pq.push({d[i],i});ll ans=0;
for(int t=0;t<k;t++){while(dead[pq.top().second]||pq.top().first!=d[pq.top().second])pq.pop();auto [v,i]=pq.top();pq.pop();ans+=v;
 int l=L[i],r=R[i];d[i]=gv(l)+gv(r)-v;
 if(l>=0){dead[l]=1;L[i]=L[l];if(L[l]>=0)R[L[l]]=i;}
 if(r<=m+1){dead[r]=1;R[i]=R[r];if(R[r]<=m+1)L[R[r]]=i;}
 pq.push({d[i],i});}
printf("%lld\n",ans);}
'''
B['backup'] = HDR + r'''
int main(){int n,k;scanf("%d %d",&n,&k);vector<ll>x(n);for(auto&v:x)scanf("%lld",&v);const ll INF=4e18;vector<vector<ll>>dp(n+1,vector<ll>(k+1,INF));
for(int i=0;i<=n;i++)dp[i][0]=0;for(int i=2;i<=n;i++)for(int j=1;j<=k;j++){dp[i][j]=dp[i-1][j];if(dp[i-2][j-1]<INF)dp[i][j]=min(dp[i][j],dp[i-2][j-1]+x[i-1]-x[i-2]);}printf("%lld\n",dp[n][k]);}
'''

R['commando'] = HDR + r'''
int main(){int n;ll a,b,c;scanf("%d %lld %lld %lld",&n,&a,&b,&c);vector<ll>P(n+1,0);for(int i=1;i<=n;i++){ll x;scanf("%lld",&x);P[i]=P[i-1]+x;}
vector<ll>dp(n+1,0);deque<int>q;q.push_back(0);
// dp[i]=max_j dp[j]+a(Pi-Pj)^2+b(Pi-Pj)+c ; line for j: slope=-2aPj, intercept=dp[j]+aPj^2-bPj ; query x=Pi increasing; slopes increasing (a<0)
auto M=[&](int j){return -2*a*P[j];};auto K=[&](int j){return dp[j]+a*P[j]*P[j]-b*P[j];};
auto val=[&](int j,ll x){return M(j)*x+K(j);};
for(int i=1;i<=n;i++){while(q.size()>=2&&val(q[0],P[i])<=val(q[1],P[i]))q.pop_front();int j=q.front();dp[i]=val(j,P[i])+a*P[i]*P[i]+b*P[i]+c;
 while(q.size()>=2){int j1=q[q.size()-2],j2=q.back();// remove j2 if useless
  __int128 lhs=(__int128)(K(j2)-K(j1))*(M(j2)-M(i)); __int128 rhs=(__int128)(K(i)-K(j2))*(M(j1)-M(j2));
  // intersection(j1,i) <= intersection(j1,j2) => j2 useless.  x12=(K1-K2)/(M2-M1), x1i=(K1-Ki)/(Mi-M1)
  __int128 A=(__int128)(K(j1)-K(i))*(M(j2)-M(j1)), Bv=(__int128)(K(j1)-K(j2))*(M(i)-M(j1));
  if(A<=Bv)q.pop_back();else break;(void)lhs;(void)rhs;}
 q.push_back(i);}
printf("%lld\n",dp[n]);}
'''
B['commando'] = HDR + r'''
int main(){int n;ll a,b,c;scanf("%d %lld %lld %lld",&n,&a,&b,&c);vector<ll>P(n+1,0);for(int i=1;i<=n;i++){ll x;scanf("%lld",&x);P[i]=P[i-1]+x;}
vector<ll>dp(n+1,LLONG_MIN);dp[0]=0;for(int i=1;i<=n;i++)for(int j=0;j<i;j++){ll X=P[i]-P[j];dp[i]=max(dp[i],dp[j]+a*X*X+b*X+c);}printf("%lld\n",dp[n]);}
'''

R['palindromes'] = HDR + r'''
int main(){static char s[300005];scanf("%s",s);int n=strlen(s);vector<array<int,26>>nx(n+3);vector<int>len(n+3),link(n+3);vector<ll>cnt(n+3,0);
for(auto&a:nx)a.fill(0);len[0]=-1;link[0]=0;len[1]=0;link[1]=0;int sz=2,last=1;
for(int i=0;i<n;i++){int c=s[i]-'a';int p=last;while(true){int l=len[p];if(i-1-l>=0&&s[i-1-l]==s[i])break;p=link[p];}
 if(nx[p][c]){last=nx[p][c];cnt[last]++;continue;}int q=sz++;len[q]=len[p]+2;if(len[q]==1)link[q]=1;else{int r=link[p];while(true){int l=len[r];if(i-1-l>=0&&s[i-1-l]==s[i])break;r=link[r];}link[q]=nx[r][c];}
 nx[p][c]=q;last=q;cnt[q]++;}
ll best=0;for(int v=sz-1;v>=2;v--){cnt[link[v]]+=cnt[v];best=max(best,cnt[v]*len[v]);}printf("%lld\n",best);}
'''
B['palindromes'] = HDR + r'''
int main(){string s;cin>>s;int n=s.size();map<string,ll>c;for(int i=0;i<n;i++)for(int j=i;j<n;j++){string t=s.substr(i,j-i+1);string r(t.rbegin(),t.rend());if(t==r)c[t]++;}ll b=0;for(auto&[t,v]:c)b=max(b,(ll)t.size()*v);printf("%lld\n",b);}
'''

R['oil'] = HDR + r'''
int R_,C,K;const ll NEG=LLONG_MIN/4;
int main(){scanf("%d %d %d",&R_,&C,&K);vector<vector<ll>>P(R_+1,vector<ll>(C+1,0));for(int i=1;i<=R_;i++)for(int j=1;j<=C;j++){ll x;scanf("%lld",&x);P[i][j]=P[i-1][j]+P[i][j-1]-P[i-1][j-1]+x;}
auto sq=[&](int i,int j){return P[i+K][j+K]-P[i][j+K]-P[i+K][j]+P[i][j];};
auto mk=[&](){return vector<vector<ll>>(R_+2,vector<ll>(C+2,NEG));};auto TL=mk(),TR=mk(),BL=mk(),BR=mk();
// index shift by 1: X[r+1][c+1] for cell (r,c)
for(int r=0;r<R_;r++)for(int c=0;c<C;c++){ll v=max(TL[r][c+1],TL[r+1][c]);if(r-K+1>=0&&c-K+1>=0)v=max(v,sq(r-K+1,c-K+1));TL[r+1][c+1]=v;}
for(int r=0;r<R_;r++)for(int c=C-1;c>=0;c--){ll v=max(TR[r][c+1],TR[r+1][c+2]);if(r-K+1>=0&&c+K<=C)v=max(v,sq(r-K+1,c));TR[r+1][c+1]=v;}
for(int r=R_-1;r>=0;r--)for(int c=0;c<C;c++){ll v=max(BL[r+2][c+1],BL[r+1][c]);if(r+K<=R_&&c-K+1>=0)v=max(v,sq(r,c-K+1));BL[r+1][c+1]=v;}
for(int r=R_-1;r>=0;r--)for(int c=C-1;c>=0;c--){ll v=max(BR[r+2][c+1],BR[r+1][c+2]);if(r+K<=R_&&c+K<=C)v=max(v,sq(r,c));BR[r+1][c+1]=v;}
auto ok=[&](ll a,ll b,ll c){return a>NEG&&b>NEG&&c>NEG;};ll ans=NEG;
vector<ll>rowMax(R_,NEG),colMax(C,NEG);for(int i=0;i+K<=R_;i++)for(int j=0;j+K<=C;j++){rowMax[i]=max(rowMax[i],sq(i,j));colMax[j]=max(colMax[j],sq(i,j));}
for(int a=0;a<R_;a++){ll top=TL[a+1][C];ll mid=NEG;for(int b=a+1;b+1<R_;b++){int i=b-K+1;if(i>=a+1)mid=max(mid,rowMax[i]);ll bot=BR[b+2][1];if(ok(top,mid,bot))ans=max(ans,top+mid+bot);}}
for(int a=0;a<C;a++){ll lf=TL[R_][a+1];ll mid=NEG;for(int b=a+1;b+1<C;b++){int j=b-K+1;if(j>=a+1)mid=max(mid,colMax[j]);ll rt=BR[1][b+2];if(ok(lf,mid,rt))ans=max(ans,lf+mid+rt);}}
for(int a=0;a+1<R_;a++)for(int c=0;c+1<C;c++){
 ll x1=TL[a+1][c+1],x2=TR[a+1][c+2],x3=BR[a+2][1];if(ok(x1,x2,x3))ans=max(ans,x1+x2+x3);
 x1=TL[a+1][C];x2=BL[a+2][c+1];x3=BR[a+2][c+2];if(ok(x1,x2,x3))ans=max(ans,x1+x2+x3);
 x1=TL[a+1][c+1];x2=BL[a+2][c+1];x3=BR[1][c+2];if(ok(x1,x2,x3))ans=max(ans,x1+x2+x3);
 x1=TL[R_][c+1];x2=TR[a+1][c+2];x3=BR[a+2][c+2];if(ok(x1,x2,x3))ans=max(ans,x1+x2+x3);}
printf("%lld\n",ans);}
'''
B['oil'] = HDR + r'''
int main(){int R_,C,K;scanf("%d %d %d",&R_,&C,&K);vector<vector<ll>>g(R_,vector<ll>(C));for(auto&r:g)for(auto&x:r)scanf("%lld",&x);
vector<array<ll,3>>s;for(int i=0;i+K<=R_;i++)for(int j=0;j+K<=C;j++){ll t=0;for(int a=0;a<K;a++)for(int b=0;b<K;b++)t+=g[i+a][j+b];s.push_back({t,i,j});}
auto dis=[&](array<ll,3>&p,array<ll,3>&q){return p[1]+K<=q[1]||q[1]+K<=p[1]||p[2]+K<=q[2]||q[2]+K<=p[2];};ll best=LLONG_MIN;int m=s.size();
for(int a=0;a<m;a++)for(int b=a+1;b<m;b++)if(dis(s[a],s[b]))for(int c=b+1;c<m;c++)if(dis(s[a],s[c])&&dis(s[b],s[c]))best=max(best,s[a][0]+s[b][0]+s[c][0]);printf("%lld\n",best);}
'''

R['stove'] = HDR + r'''
int main(){int n,k;scanf("%d %d",&n,&k);vector<ll>t(n);for(auto&x:t)scanf("%lld",&x);vector<ll>g;for(int i=0;i+1<n;i++)g.push_back(t[i+1]-t[i]-1);sort(g.rbegin(),g.rend());
ll ans=t[n-1]+1-t[0];for(int i=0;i<k-1&&i<(int)g.size();i++)ans-=g[i];printf("%lld\n",ans);}
'''
B['stove'] = HDR + r'''
int main(){int n,k;scanf("%d %d",&n,&k);vector<ll>t(n);for(auto&x:t)scanf("%lld",&x);const ll INF=4e18;vector<vector<ll>>dp(n+1,vector<ll>(k+1,INF));dp[0][0]=0;
for(int i=0;i<n;i++)for(int j=0;j<k;j++)if(dp[i][j]<INF)for(int e=i;e<n;e++)dp[e+1][j+1]=min(dp[e+1][j+1],dp[i][j]+t[e]+1-t[i]);ll b=INF;for(int j=0;j<=k;j++)b=min(b,dp[n][j]);printf("%lld\n",b);}
'''

R['bitaro'] = HDR + r'''
int main(){int h,w;scanf("%d %d",&h,&w);vector<string>g(h);static char buf[3005];for(auto&r:g){scanf("%s",buf);r=buf;}
vector<ll>ic(w,0);ll ans=0;for(int i=h-1;i>=0;i--){ll o=0;for(int j=w-1;j>=0;j--){if(g[i][j]=='O')o++;else if(g[i][j]=='I')ic[j]++;else ans+=o*ic[j];}}printf("%lld\n",ans);}
'''
B['bitaro'] = HDR + r'''
int main(){int h,w;cin>>h>>w;vector<string>g(h);for(auto&r:g)cin>>r;ll a=0;for(int i=0;i<h;i++)for(int j=0;j<w;j++)if(g[i][j]=='J')for(int k=i+1;k<h;k++)for(int l=j+1;l<w;l++)if(g[i][l]=='O'&&g[k][j]=='I')a++;printf("%lld\n",a);}
'''

R['jjooii'] = HDR + r'''
int main(){int n,k;static char s[200005];scanf("%d %d %s",&n,&k,s);vector<int>J,O,I;for(int i=0;i<n;i++){if(s[i]=='J')J.push_back(i);else if(s[i]=='O')O.push_back(i);else I.push_back(i);}
int best=INT_MAX;for(int a=0;a+k<=(int)J.size();a++){int p=J[a+k-1];int o=upper_bound(O.begin(),O.end(),p)-O.begin();if(o+k>(int)O.size())break;int q=O[o+k-1];int ii=upper_bound(I.begin(),I.end(),q)-I.begin();if(ii+k>(int)I.size())break;int e=I[ii+k-1];best=min(best,e-J[a]+1-3*k);}
printf("%d\n",best==INT_MAX?-1:best);}
'''
B['jjooii'] = HDR + r'''
int main(){int n,k;string s;cin>>n>>k>>s;int best=INT_MAX;for(int l=0;l<n;l++)for(int r=l;r<n;r++){int st=0,c=0;for(int i=l;i<=r;i++){char want=st==0?'J':(st==1?'O':'I');if(s[i]==want){c++;if(c==k){st++;c=0;}if(st==3)break;}}
 if(st==3)best=min(best,r-l+1-3*k);}printf("%d\n",best==INT_MAX?-1:best);}
'''

R['exhibition'] = HDR + r'''
int main(){int n,m;scanf("%d %d",&n,&m);vector<pair<ll,ll>>p(n);for(auto&x:p)scanf("%lld %lld",&x.first,&x.second);vector<ll>c(m);for(auto&x:c)scanf("%lld",&x);
sort(p.begin(),p.end(),[](auto&a,auto&b){return a.second!=b.second?a.second>b.second:a.first>b.first;});sort(c.rbegin(),c.rend());int j=0;for(auto&x:p){if(j<m&&x.first<=c[j])j++;}printf("%d\n",j);}
'''
B['exhibition'] = HDR + r'''
int main(){int n,m;scanf("%d %d",&n,&m);vector<pair<ll,ll>>p(n);for(auto&x:p)scanf("%lld %lld",&x.first,&x.second);vector<ll>c(m);for(auto&x:c)scanf("%lld",&x);sort(c.begin(),c.end());int best=0;
for(int mask=0;mask<(1<<n);mask++){vector<pair<ll,ll>>q;for(int i=0;i<n;i++)if(mask>>i&1)q.push_back({p[i].second,p[i].first});sort(q.begin(),q.end());int k=q.size();if(k<=best)continue;
 // assign frames: need increasing frame sizes with values non-decreasing; order by value then size, greedily pick smallest fitting frame (frames sorted)
 bool any=false;vector<int>perm(k);iota(perm.begin(),perm.end(),0);
 do{bool okv=true;for(int i=0;i+1<k;i++)if(q[perm[i]].first>q[perm[i+1]].first)okv=false;if(!okv)continue;int fi=0;bool ok=true;for(int i=0;i<k;i++){while(fi<m&&c[fi]<q[perm[i]].second)fi++;if(fi>=m){ok=false;break;}fi++;}if(ok){any=true;break;}}while(next_permutation(perm.begin(),perm.end()));
 if(any)best=k;}printf("%d\n",best);}
'''

R['haybales'] = HDR + r'''
int main(){int n,q;scanf("%d %d",&n,&q);vector<ll>x(n);for(auto&v:x)scanf("%lld",&v);sort(x.begin(),x.end());string o;while(q--){ll a,b;scanf("%lld %lld",&a,&b);o+=to_string(upper_bound(x.begin(),x.end(),b)-lower_bound(x.begin(),x.end(),a));o+='\n';}fputs(o.c_str(),stdout);}
'''
R['cowdance'] = HDR + r'''
int n;ll T;vector<ll>d;bool ok(int k){priority_queue<ll,vector<ll>,greater<ll>>pq;ll end=0;for(int i=0;i<n;i++){ll s=0;if((int)pq.size()==k){s=pq.top();pq.pop();}pq.push(s+d[i]);end=max(end,s+d[i]);}return end<=T;}
int main(){scanf("%d %lld",&n,&T);d.resize(n);for(auto&x:d)scanf("%lld",&x);int lo=1,hi=n;while(lo<hi){int m=(lo+hi)/2;if(ok(m))hi=m;else lo=m+1;}printf("%d\n",lo);}
'''
R['lemonade'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>w(n);for(auto&x:w)scanf("%lld",&x);sort(w.rbegin(),w.rend());int c=0;for(auto x:w)if(x>=c)c++;else break;printf("%d\n",c);}
'''
R['grass'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<int>d(n+1,0);for(int i=0;i<n-1;i++){int a,b;scanf("%d %d",&a,&b);d[a]++;d[b]++;}printf("%d\n",*max_element(d.begin(),d.end())+1);}
'''
B['grass'] = HDR + r'''
int n;vector<vector<int>>g;vector<int>col;int K;bool go(int u){if(u>n)return true;for(int c=1;c<=K;c++){bool ok=true;for(int v:g[u]){if(v<u&&col[v]==c)ok=false;for(int w:g[v])if(w<u&&w!=u&&col[w]==c)ok=false;}if(ok){col[u]=c;if(go(u+1))return true;col[u]=0;}}return false;}
int main(){scanf("%d",&n);g.resize(n+1);col.assign(n+1,0);for(int i=0;i<n-1;i++){int a,b;scanf("%d %d",&a,&b);g[a].push_back(b);g[b].push_back(a);}for(K=1;;K++){fill(col.begin(),col.end(),0);if(go(1)){printf("%d\n",K);return 0;}}}
'''
R['closing'] = HDR + r'''
vector<int>p;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
int main(){int n,m;scanf("%d %d",&n,&m);vector<vector<int>>g(n+1);for(int i=0;i<m;i++){int a,b;scanf("%d %d",&a,&b);g[a].push_back(b);g[b].push_back(a);}
vector<int>ord(n);for(auto&x:ord)scanf("%d",&x);p.resize(n+1);iota(p.begin(),p.end(),0);vector<char>open(n+1,0);vector<string>res(n);int comps=0;
for(int i=n-1;i>=0;i--){int u=ord[i];open[u]=1;comps++;for(int v:g[u])if(open[v]){int a=f(u),b=f(v);if(a!=b){p[a]=b;comps--;}}res[i]=comps==1?"YES":"NO";}
string o;for(auto&s:res){o+=s;o+='\n';}fputs(o.c_str(),stdout);}
'''
B['closing'] = HDR + r'''
int main(){int n,m;scanf("%d %d",&n,&m);vector<pair<int,int>>e(m);for(auto&x:e)scanf("%d %d",&x.first,&x.second);vector<int>ord(n);for(auto&x:ord)scanf("%d",&x);vector<char>open(n+1,1);
for(int i=0;i<n;i++){vector<int>c(n+1,0);int st=-1,cnt=0;for(int v=1;v<=n;v++)if(open[v]){cnt++;if(st<0)st=v;}vector<int>q{st};c[st]=1;int seen=1;for(size_t h=0;h<q.size();h++){int u=q[h];for(auto[a,b]:e){int o=a==u?b:(b==u?a:0);if(o&&open[o]&&!c[o]){c[o]=1;seen++;q.push_back(o);}}}
 puts(seen==cnt?"YES":"NO");open[ord[i]]=0;}}
'''
