# For tests that start servers of their own
import ctypes,signal,socket,sys
def free(n):
    "So many ports that nothing is using"
    l=[socket.socket() for _ in range(n)]
    for s in l:s.bind(('',0))
    r=[s.getsockname()[1] for s in l]
    for s in l:s.close()
    return r
# A server started with these has a group of its own and ends when the test does, however that ends
_c=ctypes.CDLL(None) if sys.platform=='linux' else None
child={'start_new_session':True,**({'preexec_fn':lambda:_c.prctl(1,signal.SIGTERM)} if _c else {})}
