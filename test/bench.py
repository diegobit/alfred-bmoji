#!/usr/bin/env python3
"""Times searches the way Alfred runs them: a new process each, in the workflow's folder.

    test/bench.py ORIGINAL_WORKFLOW_FOLDER NEW_WORKFLOW_FOLDER [RUNS]

Each folder's own info.plist says what to run. The two workflows take turns.
"""
import os
import plistlib
import statistics
import sys
import time

QUERIES = {
    'empty': '',
    'one letter': 'a',
    'common word': 'heart',
    'two words': 'red heart',
    'italian': 'cuore rosso',
    'no results': 'qwertyuiop',
}


def search_script(folder):
    with open(os.path.join(folder, 'info.plist'), 'rb') as file:
        objects = plistlib.load(file)['objects']
    return next(o['config']['script'] for o in objects if o['type'] == 'alfred.workflow.input.scriptfilter')


def run(folder, script, query):
    env = {
        'PATH': '/usr/bin:/bin:/usr/sbin:/sbin', 'HOME': os.environ['HOME'], 'TMPDIR': os.environ['TMPDIR'],
        'alfred_workflow_name': 'Bmoji', 'alfred_workflow_version': '2.6.0', 'skin_tone': '',
    }
    os.chdir(folder)
    start = time.perf_counter()
    reader, writer = os.pipe()
    pid = os.posix_spawn('/bin/bash', ['/bin/bash', '-c', script, 'bash', query], env, file_actions=[
        (os.POSIX_SPAWN_DUP2, writer, 1), (os.POSIX_SPAWN_CLOSE, reader), (os.POSIX_SPAWN_CLOSE, writer),
    ])
    os.close(writer)
    output = bytearray()
    while chunk := os.read(reader, 1 << 20):
        output += chunk
    os.close(reader)
    os.waitpid(pid, 0)
    return (time.perf_counter() - start) * 1000, bytes(output)


folders = [os.path.abspath(folder) for folder in sys.argv[1:3]]
runs = int(sys.argv[3]) if len(sys.argv) > 3 else 100
scripts = [search_script(folder) for folder in folders]
print(f'{"milliseconds":14}{"original":>20}{"new":>20}')
print(f'{"":14}{"median    worst":>20}{"median    worst":>20}')
for label, query in QUERIES.items():
    times = [[], []]
    for i in range(runs + 1):
        outputs = [None, None]
        for side in (0, 1) if i % 2 else (1, 0):
            took, outputs[side] = run(folders[side], scripts[side], query)
            if i:  # the first pair only warms up
                times[side].append(took)
        if query == '':
            assert len(outputs[0]) > 0 and len(outputs[1]) > 0, 'empty output'
    print(f'{label:14}' + ''.join(f'{statistics.median(t):11.1f}{max(t):9.1f}' for t in times))
