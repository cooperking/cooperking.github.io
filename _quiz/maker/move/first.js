// The first thing on every page at the new address: the name without www, and never without https
(()=>{const here=new URL('@HERE@'),l=location;if((l.host===here.host||l.host==='www.'+here.host)&&l.origin!==here.origin)l.replace(here.origin+l.pathname+l.search+l.hash)})();
