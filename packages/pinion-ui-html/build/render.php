<?php
// stdin: JSON [{slug, blade}] → stdout: JSON {slug: html}. Expands the Blade samples
// inside a Laravel app (PINION_APP). Only the build needs Laravel; its output does not.
$app = $argv[1] ?? '';
if (! is_file("$app/vendor/autoload.php")) {
    fwrite(STDERR, "Laravel app not found: $app (set PINION_APP)\n");
    exit(2);
}
$items = json_decode(stream_get_contents(STDIN), true, 512, JSON_THROW_ON_ERROR);
chdir($app);
require "$app/vendor/autoload.php";
$laravel = require "$app/bootstrap/app.php";
$laravel->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
app()->setLocale('en');
config(['pinion-ui.locale' => 'en']);

$out = [];
$failed = false;
foreach ($items as $item) {
    pn_id_reset();
    try {
        $out[$item['slug']] = trim(Illuminate\Support\Facades\Blade::render($item['blade']));
    } catch (Throwable $e) {
        $failed = true;
        fwrite(STDERR, $item['slug'].': '.$e->getMessage()."\n");
    }
}
echo json_encode($out, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
exit($failed ? 1 : 0);
