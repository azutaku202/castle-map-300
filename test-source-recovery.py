import importlib.util, pathlib, unittest, urllib.error, urllib.parse, urllib.robotparser
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('source_check',pathlib.Path(__file__).with_name('source-check.py'))
s=importlib.util.module_from_spec(spec);spec.loader.exec_module(s)
class SourceRecovery(unittest.TestCase):
    def setUp(self): s.robots.clear()
    def test_robots_rules(self):
        url='https://example.org/private'
        with patch.object(s,'fetch_robots',return_value=['User-agent: *','Disallow: /private']):
            with self.assertRaises(PermissionError): s.robots_allowed(urllib.parse.urlsplit(url),url)
            self.assertTrue(s.robots_allowed(urllib.parse.urlsplit(url),'https://example.org/open').can_fetch(s.UA,'https://example.org/open'))
    def test_unknown_robots_fails_closed(self):
        url='https://example.org/open'
        with patch.object(s,'fetch_robots',side_effect=ValueError('invalid response')):
            with self.assertRaises(ValueError): s.robots_allowed(urllib.parse.urlsplit(url),url)
    def test_retry_limits(self):
        e=urllib.error.HTTPError('https://example.org',503,'temporary',{'Retry-After':'2'},None)
        self.assertEqual(s.retry_wait(e,0),2)
        e.headers={'Retry-After':'120'}
        self.assertIsNone(s.retry_wait(e,0))
        e.code=403
        self.assertIsNone(s.retry_wait(e,0))
    def test_japanese_url(self):
        self.assertEqual(s.encoded_url('https://example.org/城?x=%E5%9F%8E#anchor'),'https://example.org/%E5%9F%8E?x=%E5%9F%8E')
if __name__=='__main__': unittest.main()
