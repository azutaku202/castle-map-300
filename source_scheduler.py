"""Bounded, host-fair scheduling. Workers never wait on a queue for the same host."""
from collections import defaultdict, deque
from concurrent.futures import ThreadPoolExecutor, wait, FIRST_COMPLETED
from urllib.parse import urlsplit


def collect_sources(entries, old, worker, workers=12):
    if not 1 <= workers <= 24:
        raise ValueError('workers must be 1..24')
    items = list(entries.items())
    groups = defaultdict(deque)
    for i, item in enumerate(items):
        groups[urlsplit(item[0]).hostname or item[0]].append((i, item))
    ready = deque(groups)
    results = [None] * len(items)
    active = {}
    with ThreadPoolExecutor(max_workers=workers) as pool:
        while ready or active:
            while ready and len(active) < workers:
                host = ready.popleft()
                i, item = groups[host].popleft()
                active[pool.submit(worker, item, old)] = (host, i)
            if not active:
                break
            done, _ = wait(active, return_when=FIRST_COMPLETED)
            for future in done:
                host, i = active.pop(future)
                results[i] = future.result()
                if groups[host]:
                    ready.append(host)
    return results
